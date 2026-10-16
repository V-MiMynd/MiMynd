import { motion } from 'framer-motion';
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from '@/lib/support';

const UPDATED = 'August 2026';

function Section({ title, children }) {
  return (
    <section className="mb-5">
      <h2 className="font-bold text-foreground text-base mb-2">{title}</h2>
      <div className="text-sm text-muted-foreground leading-relaxed space-y-2">{children}</div>
    </section>
  );
}

export default function TermsOfService() {
  return (
    <div className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-24">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-black text-foreground">Terms of Use</h1>
          <p className="text-xs text-muted-foreground mt-1">Last updated: {UPDATED}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-6 shadow-sm"
        >
          <Section title="Acceptance of these terms">
            <p>
              By creating an account or using MiMynd ("the app"), you agree to these Terms of Use. If you don't agree,
              please don't use the app. You accept these terms as part of the age-and-consent screen at first login.
            </p>
          </Section>

          <Section title="Who can use the app">
            <p>
              MiMynd is intended for users aged 13 and older. You confirm your age band when you sign in. If you're
              under 16, please review these terms with a parent or guardian. The app isn't directed to children under 13,
              and we don't knowingly accept users under 13.
            </p>
          </Section>

          <Section title="The service we provide">
            <p>
              MiMynd is a self-help and peer-support tool that offers mood tracking, journaling, coping tools,
              reminders, and community support resources. The app is provided for your personal, non-commercial use.
            </p>
          </Section>

          <Section title="Not medical or crisis advice">
            <p>
              MiMynd isn't a medical device and doesn't provide medical advice, diagnosis, or treatment. It isn't a
              substitute for professional therapy, medical care, or emergency services. Always seek advice from a
              qualified health professional for mental-health concerns. If you're in crisis or in immediate danger,
              contact emergency services (911) or a crisis line such as 988 — see the in-app Crisis Support section.
            </p>
          </Section>

          <Section title="Your content">
            <p>
              You own the entries you create (mood notes, journals, ratings, etc.). You grant us permission to store and
              process that content only to provide the app's features to you. You're responsible for what you enter;
              don't share content that's unlawful, harmful, or infringes on others' rights.
            </p>
          </Section>

          <Section title="Your privacy">
            <p>
              As the team that builds and runs MiMynd, we do have the technical ability to access the data stored in the
              app. We don't go looking through it. We will never go out of our way to read your private entries, journals,
              or notes, and we will never use your information against you. Keeping your information private is the whole
              point of MiMynd, and this promise is part of how we run the app.
            </p>
          </Section>

          <Section title="Acceptable use">
            <ul className="list-disc pl-5 space-y-1">
              <li>Don't use the app to harm yourself or others, or to encourage harm.</li>
              <li>Don't attempt to access another user's data or disrupt the service.</li>
              <li>Don't use bots, scraping, or automated access without permission.</li>
              <li>Be respectful in any peer-support or chat features.</li>
            </ul>
          </Section>

          <Section title="Accounts and security">
            <p>
              You're responsible for keeping your account secure and for activity under your account. You can delete
              your account and all your data at any time from your Profile. Keeping your account active means these
              terms remain in effect.
            </p>
          </Section>

          <Section title="Disclaimers and limitation of liability">
            <p>
              The app is provided "as is" without warranties of any kind. To the fullest extent permitted by law, we
              aren't liable for damages arising from your use of, or inability to use, the app, including any reliance
              on its tools, insights, or reminders. Nothing here limits rights you may have that can't be waived by law.
            </p>
          </Section>

          <Section title="Changes to the service and terms">
            <p>
              We may update or change features over time. We may also update these terms; the "Last updated" date above
              reflects the latest version. Continuing to use the app after a change means you accept the updated terms.
            </p>
          </Section>

          <Section title="Contact">
            <p>
              Questions about these terms? Email the MiMynd team at{' '}
              <a href={SUPPORT_MAILTO} className="font-semibold text-primary underline underline-offset-2">{SUPPORT_EMAIL}</a>,
              or use the in-app support resources.
            </p>
          </Section>
        </motion.div>
      </div>
    </div>
  );
}