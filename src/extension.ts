import * as vscode from 'vscode';
import { exec } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';

export function activate(context: vscode.ExtensionContext) {
	const disposable = vscode.commands.registerCommand(
		'gitCommitMoodTracker.analyzeCommits',
		async () => {
			const workspaceFolders = vscode.workspace.workspaceFolders;
			if (!workspaceFolders) {
				vscode.window.showErrorMessage('No workspace open');
				return;
			}

			const repoPath = workspaceFolders[0].uri.fsPath;

			// Get last 50 commit messages
			exec('git log --pretty=format:%s -n 50', { cwd: repoPath }, (err, stdout) => {
				if (err) {
					vscode.window.showErrorMessage('Not a Git repository');
					return;
				}

				runPythonAnalysis(stdout, context);
			});
		}
	);

	context.subscriptions.push(disposable);
}


function runPythonAnalysis(commits: string, context: vscode.ExtensionContext) {
const pythonScript = path.join(context.extensionPath, 'python', 'mood_analyzer.py');


const process = exec(`python "${pythonScript}"`, (error, stdout) => {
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


function showWebView(data: any[], context: vscode.ExtensionContext) {
const panel = vscode.window.createWebviewPanel(
'gitCommitMoodTracker',
'Git Commit Mood Tracker',
vscode.ViewColumn.One,
{ enableScripts: true }
);


const htmlPath = path.join(context.extensionPath, 'media', 'chart.html');
let html = fs.readFileSync(htmlPath, 'utf8');


html = html.replace('__DATA__', JSON.stringify(data));
panel.webview.html = html;
}


export function deactivate() {}