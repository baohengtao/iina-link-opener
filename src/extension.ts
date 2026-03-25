import * as vscode from 'vscode';
import { exec } from 'child_process';

export function activate(context: vscode.ExtensionContext) {
    vscode.window.showInformationMessage('iina-link-opener is loaded!');
    console.log('iina-link-opener is active!');

    // Highlight iina:// links in all files
    const provider = vscode.languages.registerDocumentLinkProvider({ scheme: '*' }, {
        provideDocumentLinks(document: vscode.TextDocument) {
            const text = document.getText();
            const links: vscode.DocumentLink[] = [];
            const regex = /iina:\/\/[^\s"]+/g;
            let match;
            while ((match = regex.exec(text)) !== null) {
                const start = document.positionAt(match.index);
                const end = document.positionAt(match.index + match[0].length);
                const range = new vscode.Range(start, end);

                // Link executes command to open IINA
                const cmdUri = vscode.Uri.parse(`command:iina-link-opener.openLink?${encodeURIComponent(JSON.stringify(match[0]))}`);
                links.push(new vscode.DocumentLink(range, cmdUri));
            }
            return links;
        }
    });
    context.subscriptions.push(provider);

    // Command to open IINA
    const disposable = vscode.commands.registerCommand('iina-link-opener.openLink', (link: string) => {
        exec(`open "${link}"`, (err) => {
            if (err) {
                vscode.window.showErrorMessage('Failed to open IINA: ' + err.message);
            }
        });
    });
    context.subscriptions.push(disposable);
}

export function deactivate() {}