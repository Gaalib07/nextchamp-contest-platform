import React from "react";
import { Link } from "react-router-dom";
import InfoPage, { InfoSection } from "./InfoPage";

const About = () => {
  return (
    <InfoPage
      title="About Us"
      intro="NextChamp is a contest platform. Creators publish contests, participants join and submit their work, and the creator picks a winner."
    >
      <InfoSection title="How it works">
        <ol>
          <li>
            A creator adds a contest with a prize, an entry fee and a deadline.
          </li>
          <li>An admin checks the contest and approves or rejects it.</li>
          <li>Participants pay the entry fee and submit their work.</li>
          <li>The creator reviews the submissions and declares one winner.</li>
        </ol>
      </InfoSection>

      <InfoSection title="What you can join">
        <p>
          Contests can be about design, photography, video, writing, coding,
          music, quizzes and more. See what is open on the{" "}
          <Link to="/all-contest">All Contests</Link> page.
        </p>
      </InfoSection>

      <InfoSection title="Who made it">
        <p>
          NextChamp is designed and built by AA Gaalib with React, Express and
          MongoDB. The code is public on{" "}
          <a
            href="https://github.com/Gaalib07/nextchamp-contest-platform"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          .
        </p>
      </InfoSection>
    </InfoPage>
  );
};

export default About;
