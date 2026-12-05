"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/extension.ts
var extension_exports = {};
__export(extension_exports, {
  activate: () => activate,
  deactivate: () => deactivate
});
module.exports = __toCommonJS(extension_exports);
var vscode = __toESM(require("vscode"));
var TERMINAL_NAME = "freebuff";
var CONFIG_SECTION = "freebuff";
var EXECUTABLE_SETTING = "executable";
function activate(context) {
  const openNewTerminalDisposable = vscode.commands.registerCommand("freebuff.openNewTerminal", async () => {
    await openTerminal(context);
  });
  const openTerminalDisposable = vscode.commands.registerCommand("freebuff.openTerminal", async () => {
    const existingTerminal = findFreebuffTerminal();
    if (existingTerminal) {
      existingTerminal.show();
      return;
    }
    await openTerminal(context);
  });
  const addFilepathDisposable = vscode.commands.registerCommand("freebuff.addFilepathToTerminal", async () => {
    const fileRef = getActiveFile();
    if (!fileRef) {
      return;
    }
    const activeTerminal = vscode.window.activeTerminal;
    const terminal = activeTerminal?.name === TERMINAL_NAME ? activeTerminal : findFreebuffTerminal();
    if (!terminal) {
      vscode.window.showInformationMessage(
        "No freebuff terminal is running yet. Open one first with Cmd+Esc (Mac) or Ctrl+Esc (Windows/Linux)."
      );
      return;
    }
    terminal.sendText(fileRef, false);
    terminal.show();
  });
  context.subscriptions.push(openNewTerminalDisposable, openTerminalDisposable, addFilepathDisposable);
  function findFreebuffTerminal() {
    return vscode.window.terminals.find((t) => t.name === TERMINAL_NAME);
  }
  async function openTerminal(context2) {
    const terminal = vscode.window.createTerminal({
      name: TERMINAL_NAME,
      iconPath: {
        light: vscode.Uri.file(context2.asAbsolutePath("images/button-dark.svg")),
        dark: vscode.Uri.file(context2.asAbsolutePath("images/button-light.svg"))
      },
      location: {
        viewColumn: vscode.ViewColumn.Beside,
        preserveFocus: false
      },
      env: {
        FREEBUFF_CALLER: "vscode"
      }
    });
    terminal.show();
    terminal.sendText(getExecutable());
  }
  function getExecutable() {
    const configured = vscode.workspace.getConfiguration(CONFIG_SECTION).get(EXECUTABLE_SETTING, "freebuff").trim();
    return configured.length > 0 ? configured : "freebuff";
  }
  function getActiveFile() {
    const activeEditor = vscode.window.activeTextEditor;
    if (!activeEditor) {
      return;
    }
    const document = activeEditor.document;
    if (document.isUntitled) {
      return;
    }
    const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri);
    if (!workspaceFolder) {
      return;
    }
    const relativePath = vscode.workspace.asRelativePath(document.uri);
    let filepathWithAt = `@${relativePath}`;
    const selection = activeEditor.selection;
    if (!selection.isEmpty) {
      const startLine = selection.start.line + 1;
      const endLine = selection.end.character === 0 && selection.end.line > selection.start.line ? selection.end.line : selection.end.line + 1;
      if (startLine === endLine) {
        filepathWithAt += `#${startLine}`;
      } else {
        filepathWithAt += `#${startLine}-${endLine}`;
      }
    }
    return filepathWithAt;
  }
}
function deactivate() {
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate
});
//# sourceMappingURL=extension.js.map
