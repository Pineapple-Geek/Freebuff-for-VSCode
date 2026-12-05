import * as vscode from "vscode"

const TERMINAL_NAME = "freebuff"
const CONFIG_SECTION = "freebuff"
const EXECUTABLE_SETTING = "executable"

// This method is called when your extension is activated.
export function activate(context: vscode.ExtensionContext) {
  const openNewTerminalDisposable = vscode.commands.registerCommand("freebuff.openNewTerminal", async () => {
    await openTerminal(context)
  })

  const openTerminalDisposable = vscode.commands.registerCommand("freebuff.openTerminal", async () => {
    // A freebuff terminal already exists => focus it
    const existingTerminal = findFreebuffTerminal()
    if (existingTerminal) {
      existingTerminal.show()
      return
    }

    await openTerminal(context)
  })

  const addFilepathDisposable = vscode.commands.registerCommand("freebuff.addFilepathToTerminal", async () => {
    const fileRef = getActiveFile()
    if (!fileRef) {
      return
    }

    // The active terminal is the freebuff one, or we fall back to any freebuff terminal.
    const activeTerminal = vscode.window.activeTerminal
    const terminal = activeTerminal?.name === TERMINAL_NAME ? activeTerminal : findFreebuffTerminal()
    if (!terminal) {
      vscode.window.showInformationMessage(
        "No freebuff terminal is running yet. Open one first with Cmd+Esc (Mac) or Ctrl+Esc (Windows/Linux).",
      )
      return
    }

    terminal.sendText(fileRef, false)
    terminal.show()
  })

  context.subscriptions.push(openNewTerminalDisposable, openTerminalDisposable, addFilepathDisposable)

  function findFreebuffTerminal(): vscode.Terminal | undefined {
    return vscode.window.terminals.find((t) => t.name === TERMINAL_NAME)
  }

  async function openTerminal(context: vscode.ExtensionContext) {
    // Create a new terminal in split screen
    const terminal = vscode.window.createTerminal({
      name: TERMINAL_NAME,
      iconPath: {
        light: vscode.Uri.file(context.asAbsolutePath("images/button-dark.svg")),
        dark: vscode.Uri.file(context.asAbsolutePath("images/button-light.svg")),
      },
      location: {
        viewColumn: vscode.ViewColumn.Beside,
        preserveFocus: false,
      },
      env: {
        FREEBUFF_CALLER: "vscode",
      },
    })

    terminal.show()
    terminal.sendText(getExecutable())
  }

  function getExecutable() {
    const configured = vscode.workspace
      .getConfiguration(CONFIG_SECTION)
      .get<string>(EXECUTABLE_SETTING, "freebuff")
      .trim()
    return configured.length > 0 ? configured : "freebuff"
  }

  function getActiveFile() {
    const activeEditor = vscode.window.activeTextEditor
    if (!activeEditor) {
      return
    }

    const document = activeEditor.document
    if (document.isUntitled) {
      return
    }

    const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri)
    if (!workspaceFolder) {
      return
    }

    // Get the relative path from workspace root
    const relativePath = vscode.workspace.asRelativePath(document.uri)
    let filepathWithAt = `@${relativePath}`

    // Check if there's a selection and add line numbers
    const selection = activeEditor.selection
    if (!selection.isEmpty) {
      // Convert to 1-based line numbers
      const startLine = selection.start.line + 1
      // A selection ending at the start of a line doesn't include that line.
      const endLine =
        selection.end.character === 0 && selection.end.line > selection.start.line
          ? selection.end.line
          : selection.end.line + 1

      if (startLine === endLine) {
        // Single line selection
        filepathWithAt += `#${startLine}`
      } else {
        // Multi-line selection
        filepathWithAt += `#${startLine}-${endLine}`
      }
    }

    return filepathWithAt
  }
}

// This method is called when your extension is deactivated
export function deactivate() {}
