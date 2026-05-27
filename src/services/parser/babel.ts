import { parse } from "@babel/parser";
import traverse from "@babel/traverse";
import * as t from "@babel/types";
import { FunctionMetadata } from "../../types";

interface BabelParseResult {
  functions: FunctionMetadata[];
  classes: string[];
  interfaces: string[];
  exports: string[];
  dependencies: string[];
}

const getTypeAnnotation = (node: t.Identifier | t.Pattern, source: string) => {
  if (t.isIdentifier(node) && node.typeAnnotation && node.typeAnnotation.start !== null && node.typeAnnotation.end !== null) {
    return source.slice(node.typeAnnotation.start, node.typeAnnotation.end).replace(/[:\s]+/, "").trim();
  }
  return undefined;
};

const extractParams = (params: Array<t.FunctionParameter | t.TSParameterProperty>, source: string) =>
  params.map((param) => {
    if (t.isTSParameterProperty(param)) {
      const inner = param.parameter;
      if (t.isIdentifier(inner)) {
        return { name: inner.name, type: getTypeAnnotation(inner, source) };
      }
      if (t.isAssignmentPattern(inner) && t.isIdentifier(inner.left)) {
        return { name: inner.left.name, type: getTypeAnnotation(inner.left, source) };
      }
      return { name: "param" };
    }
    if (t.isIdentifier(param)) {
      return { name: param.name, type: getTypeAnnotation(param, source) };
    }
    if (t.isAssignmentPattern(param) && t.isIdentifier(param.left)) {
      return { name: param.left.name, type: getTypeAnnotation(param.left, source) };
    }
    return { name: "param" };
  });

export function parseBabel(sourceCode: string, isTypeScript: boolean): BabelParseResult {
  const ast = parse(sourceCode, {
    sourceType: "unambiguous",
    errorRecovery: true,
    plugins: isTypeScript ? ["typescript", "classProperties", "decorators-legacy"] : ["classProperties"],
  });

  const functions: FunctionMetadata[] = [];
  const classes: string[] = [];
  const interfaces: string[] = [];
  const exports: string[] = [];
  const dependencies: string[] = [];
  const exportedNames = new Set<string>();
  const exportedClasses = new Set<string>();
  let currentClass: string | undefined = undefined;

  traverse(ast, {
    ImportDeclaration(path) {
      const source = path.node.source.value;
      if (!dependencies.includes(source)) dependencies.push(source);
    },
    CallExpression(path) {
      if (t.isIdentifier(path.node.callee, { name: "require" }) && path.node.arguments.length > 0) {
        const arg = path.node.arguments[0];
        if (t.isStringLiteral(arg) && !dependencies.includes(arg.value)) dependencies.push(arg.value);
      }
    },
    ExportNamedDeclaration(path) {
      if (t.isFunctionDeclaration(path.node.declaration) && path.node.declaration.id) {
        exportedNames.add(path.node.declaration.id.name);
      }
      if (t.isClassDeclaration(path.node.declaration) && path.node.declaration.id) {
        exportedNames.add(path.node.declaration.id.name);
        exportedClasses.add(path.node.declaration.id.name);
      }
      if (t.isVariableDeclaration(path.node.declaration)) {
        path.node.declaration.declarations.forEach((decl) => {
          if (t.isIdentifier(decl.id)) exportedNames.add(decl.id.name);
        });
      }
      path.node.specifiers.forEach((spec) => {
        if (t.isExportSpecifier(spec)) {
          if (t.isIdentifier(spec.exported)) exportedNames.add(spec.exported.name);
          if (t.isStringLiteral(spec.exported)) exportedNames.add(spec.exported.value);
        }
      });
    },
    ExportDefaultDeclaration(path) {
      if (t.isIdentifier(path.node.declaration)) exportedNames.add(path.node.declaration.name);
      if (t.isFunctionDeclaration(path.node.declaration) && path.node.declaration.id) {
        exportedNames.add(path.node.declaration.id.name);
      }
      if (t.isClassDeclaration(path.node.declaration) && path.node.declaration.id) {
        exportedNames.add(path.node.declaration.id.name);
        exportedClasses.add(path.node.declaration.id.name);
      }
    },
    TSInterfaceDeclaration(path) {
      interfaces.push(path.node.id.name);
    },
    TSTypeAliasDeclaration(path) {
      interfaces.push(path.node.id.name);
    },
  });

  exportedNames.forEach((name) => exports.push(name));

  traverse(ast, {
    ClassDeclaration: {
      enter(path) {
        if (path.node.id?.name) {
          currentClass = path.node.id.name;
          classes.push(path.node.id.name);
        }
      },
      exit() {
        currentClass = undefined;
      },
    },
    ClassMethod(path) {
      if (path.node.kind === "method" || path.node.kind === "constructor") {
        const key = path.node.key;
        const name = t.isIdentifier(key) ? key.name : "method";
        functions.push({
          name,
          params: extractParams(path.node.params as Array<t.FunctionParameter | t.TSParameterProperty>, sourceCode),
          returnType: path.node.returnType && path.node.returnType.start !== null && path.node.returnType.end !== null
            ? sourceCode.slice(path.node.returnType.start, path.node.returnType.end).replace(/[:\s]+/, "").trim()
            : undefined,
          isAsync: path.node.async,
          isExported: currentClass ? exportedClasses.has(currentClass) : false,
          className: currentClass,
          kind: path.node.kind === "constructor" ? "constructor" : "method",
        });
      }
    },
    FunctionDeclaration(path) {
      if (path.node.id) {
        functions.push({
          name: path.node.id.name,
          params: extractParams(path.node.params as Array<t.FunctionParameter | t.TSParameterProperty>, sourceCode),
          returnType: path.node.returnType && path.node.returnType.start !== null && path.node.returnType.end !== null
            ? sourceCode.slice(path.node.returnType.start, path.node.returnType.end).replace(/[:\s]+/, "").trim()
            : undefined,
          isAsync: path.node.async,
          isExported: exportedNames.has(path.node.id.name),
          kind: "function",
        });
      }
    },
    VariableDeclarator(path) {
      if (t.isIdentifier(path.node.id)) {
        const name = path.node.id.name;
        if (t.isArrowFunctionExpression(path.node.init) || t.isFunctionExpression(path.node.init)) {
          const params = (path.node.init.params || []) as Array<t.FunctionParameter | t.TSParameterProperty>;
          functions.push({
            name,
            params: extractParams(params, sourceCode),
            isAsync: path.node.init.async,
            isExported: exportedNames.has(name),
            kind: "function",
          });
        }
      }
    },
  });

  return { functions, classes, interfaces, exports, dependencies };
}
