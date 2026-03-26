'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { CampaignForm } from './campaign-form';

export function CreateCampaignButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex cursor-pointer items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm px-5 py-2.5 rounded-md transition-all active:scale-[0.97] shadow-sm"
      >
        <Plus size={15} strokeWidth={2.5} />
        New Campaign
      </button>

      <CampaignForm isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}