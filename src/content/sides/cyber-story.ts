/**
 * Copy for the cyber side's theatrics: the fake breach log and the terminal
 * easter egg. All of it is obviously fictional; edit freely.
 */

export const breachLog: string[] = [
  "[00:00:00] handshake ........................ ok",
  "[00:00:00] fingerprinting visitor ........... done",
  "[00:00:01] spawning reverse shell → 10.13.37.1:4444",
  "[00:00:01] bypassing waf rules .............. ok",
  "[00:00:01] escalating privileges ............ root",
  "[00:00:01] disabling telemetry .............. ok",
  "[00:00:02] exfiltrating portfolio.tar.gz .... 41%",
  "[00:00:02] exfiltrating portfolio.tar.gz .... 87%",
  "[ WARN ] honeypot signature detected",
  "[ WARN ] counter-intrusion engaged",
  "[ ALERT ] session owner: ishit",
];

export const breachHeadline = "SYSTEM COMPROMISED";
export const breachTwist = "Relax. I'm the one who stops this.";

export const terminal = {
  prompt: "guest@ishit:~$",
  banner: [
    "IB-SEC terminal v1.0. Totally legitimate, definitely not a portfolio.",
    "Type 'help' to list commands. Esc closes the session.",
  ],
  sudoReplies: [
    "sudo: you are not in the sudoers file. I am. This incident will be reported… to me.",
    "Permission denied. I wrote the firewall you're standing behind.",
    "[sudo] password for guest: ********\nNice try. That was 'hunter2'. It's never 'hunter2'.",
    "Escalation attempt logged. Your IP has been added to my list of future CTF players.",
    "sudo make me a sandwich? I don't do social engineering. I prevent it.",
  ],
  unknown: (cmd: string) => `command not found: ${cmd}. Try 'help'.`,
  surrender: "Wise choice. Nobody gets hurt. Choose your terms:",
};
