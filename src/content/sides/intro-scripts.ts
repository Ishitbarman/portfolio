/**
 * Copy for the AI/ML and Web Dev intros. Obviously theatrical: edit freely.
 * (The cyber breach copy lives in cyber-story.ts.)
 */

export const aiBoot = {
  title: "MODEL BOOT",
  log: [
    "$ python train.py --model ishit-v1",
    "loading dataset ............ 60,000 samples",
    "building network ........... 3 hidden layers",
    "optimizer: adam    lr: 3e-4",
    "epoch 1/1  [=====>               ]  31%   loss 1.284",
    "epoch 1/1  [=============>       ]  68%   loss 0.412",
    "epoch 1/1  [====================] 100%   loss 0.041",
  ],
  result: "epoch 1/1 … accuracy 99.2%",
  ready: "model ready. loading the mind…",
  reduced: "Model ready.",
};

export const webBuild = {
  command: "$ npm run build",
  log: [
    "> sides-of-ishit@1.0.0 build",
    "> next build",
    "▲ Next.js · Turbopack",
    "  Creating an optimized production build …",
    "✓ Compiled successfully",
    "✓ Checking validity of types",
    "✓ Generating static pages (27/27)",
    "✓ Build complete. Assembling layout…",
  ],
  reduced: "npm run build ✓",
};
