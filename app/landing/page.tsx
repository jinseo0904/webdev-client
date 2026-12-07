import Link from "next/link";

export default function Landing() {
  return (
    <div id="wd-landing">
      <h2>Jin-seo Kim - Final Project Submission</h2>
      <p>Team member: Jin-seo Kim (kim.jinseo@northeastern.edu)</p>
      <p>Section: CS 5610-09 (Online, Fall 2026)</p> 
      <ul>
        <li>
          <Link id="wd-landing-kambaz" href="/account/signin">
            Kambaz login & Labs page
          </Link>
        </li>
        <li>
          <a id="wd-landing-placeholder-1" href="#">
            GitHub repository to the front-end project
          </a>
        </li>
        <li>
          <a id="wd-landing-placeholder-2" href="#">
            GitHub repository to the back-end project
          </a>
        </li>
        <li>
          <a id="wd-landing-placeholder-3" href="#">
            Render server live deployment link
          </a>
        </li>
      </ul>
    </div>
  );
}
