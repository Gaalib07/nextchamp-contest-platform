import React from "react";
import { Link } from "react-router-dom";
import InfoPage, { InfoSection } from "./InfoPage";

const Faq = () => {
  return (
    <InfoPage
      title="FAQ"
      intro="Short answers to common questions about NextChamp."
    >
      <InfoSection title="How do I join a contest?">
        <p>
          Log in, open a contest from <Link to="/all-contest">All Contests</Link>
          , and pay the entry fee. Then submit your work from the same contest
          page.
        </p>
      </InfoSection>

      <InfoSection title="Why can't I log in after I register?">
        <p>
          Open the confirmation link we send to your email first. If you can't
          find it, check your spam folder. Logging in again sends a new link.
        </p>
      </InfoSection>

      <InfoSection title="How do I submit my work?">
        <p>
          Paste a link to your work or type your answer. The site doesn't take
          file uploads for submissions, so put files on a service such as Google
          Drive or GitHub and share the link.
        </p>
      </InfoSection>

      <InfoSection title="Who picks the winner?">
        <p>
          The contest's creator reviews the submissions and picks one winner.
          You can see results on the <Link to="/winners">Winners</Link> page and
          on the contest page.
        </p>
      </InfoSection>

      <InfoSection title="How can I create a contest?">
        <p>
          You need the creator role. Ask for it on the{" "}
          <Link to="/contact">Contact</Link> page. An admin approves each new
          contest before people can join it.
        </p>
      </InfoSection>
    </InfoPage>
  );
};

export default Faq;
