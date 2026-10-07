import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Mail } from 'lucide-react';
import { downloadEmailTemplate } from '@/lib/emailTemplates';

export default function EmailTemplateCard({ template }) {
  return (
    <Card className="border-0 shadow-md bg-card">
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <h3 className="font-black text-foreground text-base leading-tight">{template.name}</h3>
              <span className="text-[11px] text-muted-foreground font-semibold">{template.kb} KB</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{template.sent}</p>

            {template.variables.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {template.variables.map((v) => (
                  <span
                    key={v}
                    className="text-[11px] font-semibold text-primary bg-primary/10 rounded-full px-2 py-0.5"
                  >
                    {`{{${v}}}`}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <Button
          onClick={() => downloadEmailTemplate(template)}
          className="w-full mt-4 rounded-2xl font-bold"
        >
          <Download className="w-4 h-4 mr-2" />
          Download template
        </Button>
      </CardContent>
    </Card>
  );
}