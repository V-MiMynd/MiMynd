import React from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import EmailTemplateCard from '@/components/emailTemplates/EmailTemplateCard';
import { EMAIL_TEMPLATES } from '@/lib/emailTemplates';

export default function EmailTemplates() {
  const { data: user, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    );
  }

  if (user?.role !== 'admin') return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Email templates</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Download any email as an .html file you can keep, edit, or reuse in another tool.
          </p>
        </motion.div>

        <div className="space-y-4">
          {EMAIL_TEMPLATES.map((template, i) => (
            <motion.div
              key={template.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 * i }}
            >
              <EmailTemplateCard template={template} />
            </motion.div>
          ))}
        </div>

        <p className="text-[11px] text-muted-foreground text-center mt-6 leading-relaxed">
          The downloaded files keep their {'{{placeholders}}'} so they stay reusable. The app still
          sends its own copies, so editing a download will not change your live emails.
        </p>
      </div>
    </div>
  );
}