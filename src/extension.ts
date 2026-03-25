import * as vscode from 'vscode';
import { exec } from 'child_process';

export function activate(context: vscode.ExtensionContext) {
    console.log('iina-link-opener is active!');

    // Make iina:// links clickable in all files
    const provider = vscode.languages.registerDocumentLinkProvider({ scheme: '*' }, {
        provideDocumentLinks(document) {
            const links: vscode.DocumentLink[] = [];
            const regex = /iina:\/\/[^\s"]+/g;
            const text = document.getText();
            let match;
            while ((match = regex.exec(text)) !== null) {
                const start = document.positionAt(match.index);
                const end = document.positionAt(match.index + match[0].length);
                const range = new vscode.Range(start, end);
                // Instead of just returning the URI, use a command to open it
                const commandUri = vscode.Uri.parse(`command:iina-link-opener.openLink?${encodeURIComponent(JSON.stringify(match[0]))}`);
                links.push(new vscode.DocumentLink(range, commandUri));
            }
            return links;
        }
    });

    context.subscriptions.push(provider);

    // Command that actually opens IINA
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