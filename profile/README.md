# Phonic Factory

**Built for the human voice.**

Modern feeds traded signal for noise. Text strips away inflection, pacing, and warmth; video demands cameras, polish, and undivided attention. Humans evolved to cooperate by speaking.

**Phonic Factory** is an independent software lab building voice-first social apps—and the open [AT Protocol](https://atproto.com) machinery underneath them.

## Instruments

User-facing software built on our factory floor.

| Product | Description | Repo |
| :--- | :--- | :--- |
| **Vox Pop** | Audience audio capture and creator CRM for podcasters and communities. | [`phonicfactory/vox-pop`](https://github.com/phonicfactory/vox-pop) |
| **Bardcast** | Voice-driven tabletop RPG storytelling engine with portable AT Protocol characters. | [`phonicfactory/bardcast`](https://github.com/phonicfactory/bardcast) |
| **Kinship** | Portable contact layer and relationship-gardening engine on AT Protocol Spaces. | [`phonicfactory/kinship`](https://github.com/phonicfactory/kinship) |

## Machinery

Open-source, MIT-licensed AT Protocol primitives built for Cloudflare Workers. Every instrument above runs on these components, and each is designed to be used independently.

| Code | Primitive | Package / Authority | Role |
| :--- | :--- | :--- | :--- |
| **PF-01** | [**atproto-cf-auth**](https://github.com/phonicfactory/atproto-cf-auth) | `@phonicfactory/atproto-cf-auth` | AT Protocol OAuth and inter-service auth for Cloudflare Workers (Web Crypto, D1/KV/Postgres, Durable Object refresh locks). |
| **PF-02** | [**bouncer**](https://github.com/phonicfactory/bouncer) | `@phonicfactory/bouncer-*` · `com.phonicfactory.bouncer.*` | Zero-PII AT Protocol Space access policy, namespaced DID lists, and vitality broker. |
| **PF-03** | [**switchboard**](https://github.com/phonicfactory/switchboard) | `@phonicfactory/switchboard-*` · `com.phonicfactory.switchboard.*` | Telecom and off-protocol identity bridge for Twilio Voice/SMS, STIR/SHAKEN trust tiers, and call screening. |
| **PF-04** | [**antiphony**](https://github.com/phonicfactory/antiphony) | `@phonicfactory/antiphony-*` · `dev.antiphony.*` | Headless call-and-response audio infrastructure, transcription, and renditions ([docs.antiphony.dev](https://docs.antiphony.dev)). |

## Design Principles

- **Portable identity and data:** Built on the AT Protocol so creators and users own their audience, voices, and relationships.
- **Edge-native runtime:** Standardizing on Cloudflare Workers, D1, R2, and Workers AI keeps latency low and infrastructure small.
- **Open machinery:** Core protocol, auth, telephony, and audio primitives stay open source and cleanly decoupled from hosted apps.

[phonicfactory.com](https://phonicfactory.com) · [npm (`@phonicfactory`)](https://www.npmjs.com/org/phonicfactory)
