import type { Metadata } from "next";

import { ClientLogo } from "@/components/qyteza/client-logo";
import { DemoTag } from "@/components/qyteza/demo-tag";
import { APP_CONFIG } from "@/config/app-config";

import { EnterButton } from "./_components/enter-button";
import styles from "./_components/opening.module.css";
import { people, personById } from "./_components/people";
import { PersonSwitch } from "./_components/person-switch";
import { Poster } from "./_components/poster";

const centre = `${APP_CONFIG.name}, Korçë`;

export const metadata: Metadata = {
  title: { absolute: centre },
};

/** The first thing a person sees after coming in: the town of the four courses, their name, and the way to their page. */
export default async function Page({ searchParams }: PageProps<"/">) {
  const { roli } = await searchParams;
  const person = personById(roli);
  const firstName = person.name?.split(" ")[0];

  return (
    <div className={styles.opening}>
      {/* Belongs to the demo, not to the welcome: a strip outside it, as on the family's screen. */}
      <div className={styles.demo}>
        <PersonSwitch selectedId={person.id} people={people.map(({ id, name, role }) => ({ id, name, role }))} />
        <DemoTag />
      </div>
      <main className={styles.welcome}>
        <div className={`${styles.scene} daylight`}>
          <Poster />
          <ClientLogo alt={centre} className={styles.logo} />
        </div>
        <div className={styles.wall}>
          <div className={styles.greeting}>
            <h1>
              {firstName ? (
                <>
                  Mirë se erdhët, <span>{firstName}!</span>
                </>
              ) : (
                "Mirë se erdhët!"
              )}
            </h1>
            <p>{person.role}</p>
          </div>
          <EnterButton href={person.page} label={person.action} course={person.course} />
        </div>
      </main>
    </div>
  );
}
