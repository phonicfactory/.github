# Phonic Factory Philosophy

**Built for the human voice.**

## Why We Exist
Modern social software optimized for volume, not understanding. The resulting noise has pushed people into isolation.

- **Text is lossy.** It strips away inflection, pacing, hesitation, and warmth—turning simple coordination into friction.
- **Video is heavy.** It demands cameras, lighting, undivided visual attention, and performance.
- **Voice is the evolutionary sweet spot.** Humans evolved to cooperate by speaking. An audio recording carries massive human bandwidth at a fraction of the cognitive and production barrier of video.

Phonic Factory exists to build voice-first social software that cuts through noise and restores high-bandwidth human connection—on open protocols where users own their identity, audio, and relationships.

## Identity & Craft
- **Software lab, not an agency:** We ship and operate our own opinionated software.
- **Hardware manufacturer register:** Think Bell Labs, Braun, or Teenage Engineering rather than generic SaaS. Precision, restraint, clear specs, zero gimmicks (even the name *Phonic Factory* uses standard spelling rather than trendy misspellings).
- **A dot in every logo:** Each product has its own look, and every logo has a dot somewhere in it. It's how you can tell they come from the same factory.
- **Audio is tactile, never intrusive:** Never autoplay sound. On web surfaces, audio should feel like a physical instrument the user chooses to touch (short inflection demos, spoken spec briefs, live talkback intercoms).
- **Hide the plumbing from end users:** Creators and friends should feel human warmth and portability, never XRPC or Lexicon jargon. Developers on our factory floor get blunt, rigorous, open-source specs.

## Architecture: Instruments vs. Machinery
Every repo in `phonicfactory` belongs to one of two layers:

1. **Machinery (`PF-01`–`PF-04`):** Open-source, MIT-licensed AT Protocol and Cloudflare Workers primitives (`atproto-cf-auth`, `bouncer`, `switchboard`, `antiphony`). Each is designed to work independently of our consumer apps.
2. **Instruments:** User-facing products (`vox-pop`, `bardcast`, `kinship`) built on top of our machinery.

**Portfolio boundary:** Non-voice or general-purpose tools built by the founder (such as `bbthorson/pinakes`) stay outside this organization and are consumed as standard versioned upstream dependencies.
