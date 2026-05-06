import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";

const TypingMessage = ({ content, sender }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (sender === "USER") {
      setDisplayedText(content);
      return;
    }
    if (index < content.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + content[index]);
        setIndex((prev) => prev + 1);
      }, 15);
      return () => clearTimeout(timeout);
    }
  }, [index, content, sender]);

  return (
    <ReactMarkdown
      components={{
        p: ({ node, ...props }) => <p style={{ margin: 0 }} {...props} />,
      }}
    >
      {displayedText}
    </ReactMarkdown>
  );
};

export default TypingMessage;
