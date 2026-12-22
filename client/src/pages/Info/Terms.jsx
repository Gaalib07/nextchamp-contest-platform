import React from "react";
import { Link } from "react-router-dom";
import InfoPage, { InfoSection } from "./InfoPage";

const Terms = () => {
  return (
    <InfoPage
      title="Terms of Service"
      updated="22 December 2026"
      intro="These are the rules for using NextChamp. By using the site, you agree to them."
    >
      <InfoSection title="Your account">
        <ul>
          <li>
            Use your own email address and confirm it before you log in.
          </li>
          <li>Keep your password private.</li>
          <li>
            New accounts are normal users. Only an admin can change a role.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="Joining a contest">
        <ul>
          <li>You join a contest by paying its entry fee through Stripe.</li>
          <li>
            Check the amount and currency on the Stripe page before you pay.
          </li>
          <li>
            The site has no automatic refunds. If something goes wrong with a
            payment, use the <Link to="/contact">Contact</Link> page.
          </li>
          <li>
            Follow the contest's instructions and submit before its deadline.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="Your work">
        <ul>
          <li>Submit only work that you made or have permission to use.</li>
          <li>
            Your work stays yours. The contest's creator and admins can view it.
          </li>
          <li>Don't submit anything illegal, harmful or offensive.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Creating a contest">
        <ul>
          <li>Describe the task, entry fee, prize and deadline honestly.</li>
          <li>
            An admin must approve a contest before people can pay to join it.
          </li>
          <li>You can edit or delete your contest only until it is approved.</li>
          <li>
            You choose one winner, and the choice can't be changed later.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="Prizes">
        <p>
          The prize shown on a contest is set by its creator. NextChamp doesn't
          send prize money automatically.
        </p>
      </InfoSection>

      <InfoSection title="The service">
        <p>
          NextChamp is provided as it is. It may change, be slow or be
          unavailable at times. Admins can reject or remove contests that break
          these rules.
        </p>
      </InfoSection>
    </InfoPage>
  );
};

export default Terms;
