import type { ReactNode } from "react";
import { env } from "#/env";
import { ReviewBar } from "./shell";

export function Gate({ children }: { children: ReactNode }) {
  return (
    <>
      <ReviewBar />
      <div className="gate">
        <div className="gate-intro">
          <a href={env.VITE_WEBSITE_URL}>
            <img
              src={`${import.meta.env.BASE_URL}brand/begi-paramount-logo-white.svg`}
              alt="Begi Paramount website"
              width="190"
              height="56"
            />
          </a>
          <div>
            <h1>Bring us business. Get paid for it.</h1>
            <p>
              Send clients and opportunities to Begi, follow each one, and earn
              commission when the client pays.
            </p>
          </div>
          <ol>
            <li>
              <strong>Send the client</strong>Share your link or fill in a short
              form.
            </li>
            <li>
              <strong>Follow the progress</strong>See each stage, from first
              call to signed contract.
            </li>
            <li>
              <strong>Withdraw your commission</strong>Ask for it once the
              client has paid and the holding period ends.
            </li>
          </ol>
        </div>
        <main className="gate-form">{children}</main>
      </div>
    </>
  );
}
