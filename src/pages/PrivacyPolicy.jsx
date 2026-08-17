import { motion } from 'framer-motion';

// Last updated date is generated at render so it always reflects the build.
const UPDATED = 'August 2026';

function Section({ title, children }) {
  return (
    <section className="mb-5">
      <h2 className="font-bold text-foreground text-base mb-2">{title}</h2>
      <div className="text-sm text-muted-foreground leading-relaxed space-y-2">{children}</div>
    </section>
  );
}

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-24">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-black text-foreground">Privacy Policy</h1>
          <p className="text-xs text-muted-foreground mt-1">Last updated: {UPDATED}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-6 shadow-sm"
        >
          <Section title="Overview">
            <p>
              FlockMind ("we", "us", "the app") is a self-help and peer-support wellness app designed for
              teenagers. This policy explains what data we collect, why we collect it, how it's protected, and the
              choices you have. We never sell your data and we do not share it with third parties for advertising.
            </p>
          </Section>

          <Section title="Information we collect">
            <p><strong>Account information.</strong> Your name and email address, collected when you sign up through the app's login.</p>
            <p><strong>Information you enter.</strong> Mood check-ins, daily tracker entries, journal entries and their tags, sleep logs, coping-tool ratings and notes, weekly goals and challenges, and reminders preferences (such as your chosen reminder time and bedtime).</p>
            <p><strong>Usage data.</strong> An activity log of in-app actions (for example, that you completed a check-in or tried a coping tool) so we can show you your progress and award badges. We do not use this to profile you for advertising.</p>
          </Section>

          <Section title="How we use your information">
            <p>We use your data only to provide and improve the features you use:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>To display your own trends, scores, streaks, and history back to you.</li>
              <li>To send you the optional reminders you've turned on (email).</li>
              <li>To keep a transparent, personal audit trail you can view in your Profile.</li>
              <li>To keep the app secure and working reliably.</li>
            </ul>
          </Section>

          <Section title="Sharing of your data">
            <p>
              We do <strong>not</strong> sell or rent your data, and we do not share it with third parties for their own
              marketing. Your data is only visible to you — the app enforces per-user isolation so one person cannot see
              another person's records. Anonymous, aggregated statistics may be used in research only if you turn on
              Research Mode in your Profile.
            </p>
          </Section>

          <Section title="Data security">
            <p>
              All data is transmitted over HTTPS. Access to your records is restricted to your account through per-user
              access controls. No method of transmission or storage is perfectly secure, but we work to protect your
              information using reasonable technical measures.
            </p>
          </Section>

          <Section title="Children and teens">
            <p>
              FlockMind is intended for users aged 13 and older. Before using the app, you confirm your age band and
              agree to this Privacy Policy and our Terms of Use. If you are under 16, please review these terms with a
              parent or guardian. If you believe a child under 13 has registered, please contact us so we can delete the
              account.
            </p>
          </Section>

          <Section title="Data retention and deletion">
            <p>
              You can delete your account and all of your data at any time from Profile → Delete Account. Deletion is
              permanent and cannot be undone. Until you delete it, your data is retained so the app can keep showing you
              your history and progress.
            </p>
          </Section>

          <Section title="Your choices">
            <ul className="list-disc pl-5 space-y-1">
              <li>Turn reminders on or off and choose how you receive them in Profile.</li>
              <li>Export your wellness data as a report from your Profile.</li>
              <li>Delete your account and all associated data at any time.</li>
              <li>Opt into or out of Research Mode for anonymous aggregated insights.</li>
            </ul>
          </Section>

          <Section title="Not medical advice">
            <p>
              FlockMind is a self-help and peer-support tool. It isn't a substitute for therapy, medical care, or
              professional crisis response. If you are in crisis, please use the resources in the Crisis Support section
              of the app.
            </p>
          </Section>

          <Section title="Changes to this policy">
            <p>
              We may update this policy as the app evolves. We'll note the "Last updated" date above so you can see when
              anything changed. Continued use after a change means you accept the updated policy.
            </p>
          </Section>

          <Section title="Contact">
            <p>Questions about your privacy or this policy? Use the in-app support and crisis resources, or contact the FlockMind team through the support channels listed in the app.</p>
          </Section>
        </motion.div>
      </div>
    </div>
  );
}