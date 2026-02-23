import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Clock } from 'lucide-react';

export default function LicensedTherapist() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50/30 to-purple-50/20 flex items-center justify-center p-4">
      <Card className="max-w-md border-0 shadow-xl bg-white/90 backdrop-blur">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-violet-400 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Coming Soon</h2>
          <p className="text-slate-600 leading-relaxed mb-4">
            This feature is currently in development. We're working on connecting you with trained support soon.
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
            <Clock className="w-4 h-4" />
            <span>Check back soon for updates</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}