import { useState } from 'react';
import Editor from '@monaco-editor/react';
import styles from './ScanSection.module.css';

export default function ScanSection({ onScanStart = () => {}, onScanComplete, status }) {
    const [code, setCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleEditorChange = (value) => {
        setCode(value || '');
    };

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        if (!file.name.endsWith('.rs')) {
            alert('Please upload a Rust  (.rs) file');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            setCode(e.target.result);
        };
        reader.readAsText(file);
    };

    const handlePasteClick = async () => {
        try {
            const text = await navigator.clipboard.readText();
            if (!text) {
                alert('Clipboard is empty.');
                return;
            }
            setCode(text);
        } catch (err) {
            console.error('Clipboard read failed:', err);
            alert('Unable to read from clipboard. Please allow clipboard access or paste manually.');
        }
    };

    const solidityTokens = {
        defaultToken: '',
        tokenPostfix: '.rs',        
        keywords: [
    // Core Rust
    'use', 'mod', 'crate', 'pub', 'impl', 'trait', 'struct', 'enum',
    'fn', 'const', 'static', 'let', 'mut', 'self', 'super',
    'where', 'type', 'as', 'dyn',

    // Ownership & Memory
    'move', 'ref', 'borrow', 'clone', 'copy',
    'Box', 'Rc', 'Arc', 'Option', 'Result',

    // Control Flow
    'if', 'else', 'match', 'loop', 'while', 'for', 'in',
    'break', 'continue', 'return',

    // Error Handling
    'panic', 'unwrap', 'expect', 'assert', 'assert_eq',

    // Async / Traits
    'async', 'await',

    // Macros
    'macro_rules', 'derive',

    // Visibility / Safety
    'unsafe',

    // Blockchain / Smart Contract Common
    'env', 'msg', 'storage', 'state', 'query', 'execute',
    'instantiate', 'deps', 'info', 'ctx',

    // Serialization
    'serde', 'Serialize', 'Deserialize'
]
        
        ,
        typeKeywords: ['bool', 'string', 'address', 'uint', 'uint256', 'int', 'bytes', 'bytes32'],
        operators: [
            '=', '>', '<', '!', '~', '?', ':', '==', '<=', '>=', '!=', '&&', '||', '++', '--', '+', '-', '*', '/',
            '&', '|', '^', '%', '<<', '>>', '>>>', '+=' , '-=', '*=', '/=', '&=', '|=', '^=', '%=', '<<=', '>>='
        ],
        symbols: /[=><!~?:&|+\-*\/\^%]+/,
        tokenizer: {
            root: [
                [/[a-z_$][\w$]*/, {
                    cases: {
                        '@keywords': 'keyword',
                        '@typeKeywords': 'type',
                        '@default': 'identifier'
                    }
                }],
                [/[A-Z][\w\$]*/, 'type.identifier'],
                { include: '@whitespace' },
                [/[{}()\[\]]/, '@brackets'],
                [/@symbols/, {
                    cases: {
                        '@operators': 'operator',
                        '@default': ''
                    }
                }],
                [/\d*\.\d+([eE][\-+]?\d+)?/, 'number.float'],
                [/0[xX][0-9a-fA-F]+/, 'number.hex'],
                [/\d+/, 'number'],
                [/\/\/.*$/, 'comment'],
                [/\/\*/, 'comment', '@comment'],
                [/".*?"/, 'string'],
                [/'.*?'/, 'string']
            ],
            comment: [
                [/[^/*]+/, 'comment'],
                [/\*\//, 'comment', '@pop'],
                [/./, 'comment']
            ],
            whitespace: [
                [/[ \t\r\n]+/, 'white'],
            ],
        }
    };

    const solidityTheme = {
        base: 'vs-dark',
        inherit: true,
        rules: [
            { token: 'keyword', foreground: 'c792ea' },
            { token: 'type', foreground: '82aaff' },
            { token: 'number', foreground: 'f78c6c' },
            { token: 'string', foreground: 'c3e88d' },
            { token: 'comment', foreground: '546e7a' },
            { token: 'operator', foreground: '89ddff' },
        ],
        colors: {}
    };

    const handleEditorMount = (editor, monaco) => {
        const encoded = monaco.languages.getEncodedLanguageId
            ? monaco.languages.getEncodedLanguageId('rust')
            : 0;
        if (!encoded) {
            monaco.languages.register({ id: 'rust' });
        }
        monaco.languages.setMonarchTokensProvider('rust', solidityTokens);

        monaco.editor.defineTheme('solidity-dark', solidityTheme);
        monaco.editor.setTheme('solidity-dark');
    };

    const sendData = async () => {
        if (code.trim() === '') {
            alert('Please enter or upload rust code to scan.');
            return;
        }

        onScanStart();
        setIsLoading(true);

        let succeeded = false;
        try {
            const lines = code.split('\n');
            const results = [];


            for (let i = 0; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;

                const response = await fetch(
                    "http://127.0.0.1:8000/apipretrained/pretrained/",
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ path: line }),
                    }
                );

                const responseText = await response.text();
                console.log('Response from backend:', responseText);

                if (!response.ok) {
                    throw new Error(`Error at line ${i + 1}: ${responseText}`);
                }

                const result = JSON.parse(responseText);
                results.push({ ...result, lineNumber: i + 1 });
            }

            onScanComplete(results);
            succeeded = true;
        } catch (error) {
            console.error('Error during scan:', error);
            alert('An error occurred during the scan. Check the console.');
        } finally {
            setIsLoading(false);
            if (!succeeded) {
                onScanComplete([]);
            }
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Code Input</h2>
                <p className={styles.subtitle}>
                    Paste code or upload a Rust (.rs) file
                </p>
            </div>

            <div className={styles.uploadRow}>
                <label className={styles.uploadButton}>
                    Upload .rs File
                    <input
                        type="file"
                        accept=".rs"
                        hidden
                        onChange={handleFileUpload}
                    />
                </label>
                <button
                    type="button"
                    className={styles.pasteButton}
                    onClick={handlePasteClick}
                >
                    Paste
                </button>
            </div>

            <div className={styles.editorContainer}>
                <Editor
                    height="100%"
                    width="100%"
                    language="rust"
                    theme="solidity-dark"
                    onMount={handleEditorMount}
                    value={code}
                    onChange={handleEditorChange}
                    options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        wordWrap: 'on',
                    }}
                />
            </div>

            <button
                className={styles.scanButton}
                onClick={sendData}
                disabled={isLoading}
            >
                {isLoading ? 'Scanning...' : 'Start Scan'}
            </button>

            <div className={styles.progressLine}>
                <span
                    className={styles.progressDot}
                    data-active={isLoading || status === 'Scanning'}
                />
                <span className={styles.progressText}>
                    {isLoading
                        ? 'Analyzing AST…'
                        : status === 'Done'
                            ? 'Scan complete'
                            : status === 'Scanning'
                                ? 'Scanning…'
                                : 'Idle'}
                </span>
            </div>
        </div>
    );
}
