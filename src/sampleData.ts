export interface SamplePreset {
  id: string;
  label: string;
  description: string;
  requestText: string;
  sampleReply?: string;
}

export const PRIMARY_SAMPLE_REQUEST =
  'Build a modern clothing website with product pages and online payments. It should be mobile-friendly and easy to use. Add an admin panel so we can manage products. Complete everything as soon as possible.';

export const SAMPLE_CLIENT_REPLY =
  'Remove online payments. Instead, add WhatsApp ordering so customers can confirm orders directly.';

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'clothing_store',
    label: 'Clothing Store (Main Sample)',
    description: 'E-commerce request with confirmed features, vague adjectives, and missing details.',
    requestText: PRIMARY_SAMPLE_REQUEST,
    sampleReply: SAMPLE_CLIENT_REPLY,
  },
  {
    id: 'portfolio_site',
    label: 'Photography Portfolio',
    description: 'Portfolio request to verify context-aware rules without irrelevant e-commerce questions.',
    requestText:
      'Create a photography portfolio website with a clean gallery and a contact form. Make it look attractive and fast. I need to showcase wedding and architecture projects.',
    sampleReply:
      'Please also add a downloadable PDF bio and keep the contact form.',
  },
  {
    id: 'vague_request',
    label: 'Very Vague Request',
    description: 'Minimal request with subjective terms and almost no confirmed deliverables.',
    requestText:
      'I need something modern and attractive for my business. Keep it simple, user-friendly, and finish it as soon as possible.',
  },
];
