import React from "react";

/**
 * Custom lightweight parser to convert AI-generated Markdown strings into beautiful structured React/JSX elements.
 * Strips out raw markdown symbols (like ###, ####, **, -, *) and returns styled tags.
 */
export function parseMarkdownToJSX(text) {
    if (!text) return null;
    const lines = text.split("\n");
    const elements = [];
    let keyCount = 0;
    let currentList = null;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) {
            if (currentList) {
                elements.push(
                    <ul className="analysis-list" key={`list-${keyCount++}`}>
                        {currentList}
                    </ul>
                );
                currentList = null;
            }
            continue;
        }

        // Headers (e.g., ### Title)
        if (line.startsWith("### ")) {
            if (currentList) {
                elements.push(<ul className="analysis-list" key={`list-${keyCount++}`}>{currentList}</ul>);
                currentList = null;
            }
            elements.push(
                <h3 className="analysis-h3" key={`h3-${keyCount++}`}>
                    {line.replace("### ", "")}
                </h3>
            );
            continue;
        }

        // Subheaders (e.g., #### Strengths)
        if (line.startsWith("#### ")) {
            if (currentList) {
                elements.push(<ul className="analysis-list" key={`list-${keyCount++}`}>{currentList}</ul>);
                currentList = null;
            }
            elements.push(
                <h4 className="analysis-h4" key={`h4-${keyCount++}`}>
                    {line.replace("#### ", "")}
                </h4>
            );
            continue;
        }

        // List items (e.g., - Bullet or * Bullet)
        if (line.startsWith("- ") || line.startsWith("* ")) {
            let content = line.substring(2);
            // Replace bold markdown **text** with standard text or <strong>
            const boldRegex = /\*\*(.*?)\*\*/g;
            const parts = [];
            let lastIndex = 0;
            let match;
            while ((match = boldRegex.exec(content)) !== null) {
                if (match.index > lastIndex) {
                    parts.push(content.substring(lastIndex, match.index));
                }
                parts.push(<strong key={`li-bold-${keyCount++}`}>{match[1]}</strong>);
                lastIndex = boldRegex.lastIndex;
            }
            if (lastIndex < content.length) {
                parts.push(content.substring(lastIndex));
            }

            if (!currentList) {
                currentList = [];
            }
            currentList.push(
                <li className="analysis-li" key={`li-${keyCount++}`}>
                    {parts.length > 0 ? parts : content}
                </li>
            );
            continue;
        }

        // Regular lines with potential bold formatting
        if (currentList) {
            elements.push(<ul className="analysis-list" key={`list-${keyCount++}`}>{currentList}</ul>);
            currentList = null;
        }

        // Bold formatting parser (e.g., **Key**: Value)
        const boldRegex = /\*\*(.*?)\*\*/g;
        const parts = [];
        let lastIndex = 0;
        let match;
        while ((match = boldRegex.exec(line)) !== null) {
            if (match.index > lastIndex) {
                parts.push(line.substring(lastIndex, match.index));
            }
            parts.push(<strong key={`p-bold-${keyCount++}`}>{match[1]}</strong>);
            lastIndex = boldRegex.lastIndex;
        }
        if (lastIndex < line.length) {
            parts.push(line.substring(lastIndex));
        }

        elements.push(
            <p className="analysis-p" key={`p-${keyCount++}`}>
                {parts.length > 0 ? parts : line}
            </p>
        );
    }

    if (currentList) {
        elements.push(
            <ul className="analysis-list" key={`list-${keyCount++}`}>
                {currentList}
            </ul>
        );
    }

    return elements;
}
