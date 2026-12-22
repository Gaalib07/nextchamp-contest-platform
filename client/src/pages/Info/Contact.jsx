import React from "react";
import { Link } from "react-router-dom";
import InfoPage, { InfoSection } from "./InfoPage";

const Contact = () => {
  return (
    <InfoPage
      title="Contact"
      intro="Have a question, found a problem or want to suggest something? Reach us on GitHub."
    >
      <InfoSection title="Report a problem or ask a question">
        <p>
          Open an issue on the project page. You need a free GitHub account.
          Issues are public, so please don't include passwords, payment details
          or other private information.
        </p>
        <p>
          <a
            href="https://github.com/Gaalib07/nextchamp-contest-platform/issues"
            target="_blank"
            rel="noreferrer"
          >
            Open an issue on GitHub
          </a>
        </p>
      </InfoSection>

      <InfoSection title="Developer">
        <p>
          NextChamp is made by AA Gaalib:{" "}
          <a
            href="https://github.com/Gaalib07"
            target="_blank"
            rel="noreferrer"
          >
            github.com/Gaalib07
          </a>
        </p>
      </InfoSection>

      <InfoSection title="Before you write">
        <p>
          The answer may already be on the <Link to="/faq">FAQ</Link> page.
        </p>
      </InfoSection>
    </InfoPage>
  );
};

export default Contact;
