"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const child_process_1 = require("child_process");
const path = require("path");
const fs = require("fs");
function activate(context) {
    const disposable = vscode.commands.registerCommand('gitCommitMoodTracker.analyzeCommits', async () => {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders) {
            vscode.window.showErrorMessage('No workspace open');
            return;
        }
        const repoPath = workspaceFolders[0].uri.fsPath;
        // Get last 50 commit messages
        (0, child_process_1.exec)('git log --pretty=format:%s -n 50', { cwd: repoPath }, (err, stdout) => {
            if (err) {
                vscode.window.showErrorMessage('Not a Git repository');
                return;
            }
            runPythonAnalysis(stdout, context);
        });
    });
    context.subscriptions.push(disposable);
}
function runPythonAnalysis(commits, context) {
    const pythonScript = path.join(context.extensionPath, 'python', 'mood_analyzer.py');
    const process = (0, child_process_1.exec)(`python "${pythonScript}"`, (error, stdout) => {
        if (error) {
            vscode.window.showErrorMessage('Python execution failed');
            return;
        }
        const data = JSON.parse(stdout);
        showWebView(data, context);
    });
    process.stdin?.write(commits);
    process.stdin?.end();
}
function showWebView(data, context) {
    const panel = vscode.window.createWebviewPanel('gitCommitMoodTracker', 'Git Commit Mood Tracker', vscode.ViewColumn.One, { enableScripts: true });
    const htmlPath = path.join(context.extensionPath, 'media', 'chart.html');
    let html = fs.readFileSync(htmlPath, 'utf8');
    html = html.replace('__DATA__', JSON.stringify(data));
    panel.webview.html = html;
}
function deactivate() { }
//# sourceMappingURL=extension.js.map