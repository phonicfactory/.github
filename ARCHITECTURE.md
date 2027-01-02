# Phonic Factory Architecture

**Status: draft, for alignment.** Written 2027-01-01 and checked against each repo's main branch that day.

This page says how the products fit together and where they're heading. It isn't a spec. [PHILOSOPHY.md](PHILOSOPHY.md) says why we build, [FACTORY.md](FACTORY.md) how, and [FACTORY-INDEX.md](FACTORY-INDEX.md) what exists. Where this page disagrees with a repo's own decisions, the repo describes today, and the difference belongs under [Undecided](#undecided).

## The idea

A phone app that does everything does nothing with care. We're taking it apart. Capturing, sending, working through replies, finding something to hear, talking as a group, knowing people and live calling are different acts, and each deserves its own instrument. The instruments share machinery, and the person owns what passes through them.

## What we hold to

1. **One instrument, one act.** When a feature asks for a different posture, such as talking live instead of leaving a note, it probably belongs in a different app.
2. **Split by direction, not by kind of person.** Takes sends voice out. Vox Pop works through what comes back. Nobody has to decide whether they're a "creator" first.
3. **What you say belongs to you.** Its home should be your account, or your show's, not one of our apps.
4. **Take the short path.** An app writes to a person's account itself. Shared services exist for what an app can't do alone, and aren't a toll booth in between.
5. **Closeness is private.** Knowing who matters to someone is the most sensitive thing we hold. It leaves their device only when they choose.
6. **Names give things away.** What a space or list is called can reveal a friendship or a group, even when nobody can open it. Names never appear in public, and an address says nothing about what's inside or who it's for.
7. **Share on the second need.** Build something inside one product first. Move it to machinery when another product needs the same thing.

## Instruments

| Instrument | Its act | Today | Heading |
|---|---|---|---|
| **Takes** | Say something and send it on | Private voice notes, on the web. Shares with a person, makes a task, or hands over a copy | Recording public prompts too. A native app for recording in the background |
| **Vox Pop** | Listen to what comes back | Creates prompts, collects replies and works through them. Can collect on public prompts from other apps. Web, mobile, embed | "TweetDeck for voice": every prompt you have out, wherever it was recorded |
| **Kinship** | Know your people | Android contacts app, with rings of closeness and a talk log. Live sharing is built but off | Helping other instruments respect closeness, if the person chooses |
| **Bardcast** | Talk as a group | Game nights turned into an audio show in players' voices. A campaign already works as a group chat | A group messaging app with a strong point of view, not a general one |
| **Audio browser** (no name yet) | Find something to hear | Doesn't exist | A place to browse and play public audio, such as podcasts and public prompts |
| **Dialer** | Talk live | Doesn't exist | An app for placing calls. Separate, because ringing and talking need a different design from recording |

## Machinery

| Part | Responsible for | Not responsible for |
|---|---|---|
| **atproto-cf-auth** (PF-01) | Sign-in, and checking calls between services | Anything after sign-in |
| **Bouncer** (PF-02) | Who may enter a shared space, and lists of account ids | Ordinary personal spaces. Names, closeness or content |
| **Switchboard** (PF-03) | Matching identities from outside AT Protocol with the accounts and services inside it. Today that's phone numbers: calls, texts, caller identity, screening | Anything with no outside identity to match, such as web recordings and tasks. Routing notes between apps |
| **Antiphony** (PF-04) | Audio storage, transcripts and processing | Sign-in. Live calls |

```text
   Takes        Vox Pop       Kinship       Bardcast     (Audio browser)   (Dialer)
  send out    work through  know people   talk as group    find audio     talk live
     |             |             |              |               |             |
     +-------------+-------------+-------+------+---------------+-------------+
                                         |
                      +------------------+-------------------+
                      |                                      |
              the person's account                       machinery
              (their notes, their spaces)     sign-in · Bouncer · Switchboard · Antiphony
```

Instruments in brackets don't exist yet.

Each instrument uses only the parts it needs.

## Undecided

Each of these is a place where the first draft of this page and the code disagree, or where nobody has chosen. The leanings are suggestions, not decisions.

### Can every prompt live in its owner's account?

- **Aim:** yes. The record in the account is the whole connection: Takes publishes it, Vox Pop finds it, and neither calls the other.
- **Today:** Vox Pop can find public prompts that other apps published to a person's account, and the person picks which ones collect replies. This is new, off by default, and not yet tried with a real account. Prompts made in Vox Pop go to the person's account only if they've connected it. Otherwise Vox Pop owns them.
- **Missing:** Takes can't publish a prompt yet. That's the next step, and it comes before retiring Vox Pop's new-prompt page.
- **To settle:** what happens to unlisted prompts, which can't live in a public account, and to people who never connect one. See `specs/future/account-channel.md` in vox-pop.

### Who owns a show's prompts?

- **Today:** Vox Pop already has a model. The organization owns the prompt and the person is its author. Keeping a show's prompts on its own account is mostly built, and linking one is switched off.
- **Leaning:** start from that model (`specs/organizations.md` in vox-pop) instead of writing a second one for Takes.

### May closeness leave Kinship?

- **First draft:** Kinship gives Bouncer its tiers, so gating and interruptions follow real closeness.
- **Today:** the opposite. Kinship stopped sending ring lists on 2026-12-31, because it tells people only they can see their rings.
- **Leaning:** keep the promise. A person could choose to share a list they made on purpose, such as "can ring through". Kinship never sends rings by itself.

### Should the apps share a look?

- **First draft:** shared token names and audio visuals, with a swappable skin for each product.
- **Today:** each product has its own tokens. The index says to leave them, and Takes keeps its theme and halftone strip until a second app wants them.
- **Decided:** every logo has a dot in it somewhere ([PHILOSOPHY.md](PHILOSOPHY.md)). Otherwise, each product looks like itself.
- **Decided:** share names, never a whole look. A new app uses the names in Takes' [`field-deck.css`](https://github.com/phonicfactory/takes/blob/main/src/theme/field-deck.css), which say what each thing is for (`--accent-record`, `--voice`, `--danger`), and gives them its own values. Apps that already have their own names keep them.
- **Decided:** a page theme belongs to a person, not an app. It dresses the public pages they publish, in whichever app they published them. An app's own screens never wear one, so each product still looks like itself. Themes are `com.phonicfactory.page.theme` records in the person's account. The format lives in Vox Pop until a second app needs it.
- **Themes live in their apps,** not in this repo. When a second app uses the names, they become a small npm package. Shared pieces, such as the halftone strip, join it once two apps use them.

## Not built yet

| What | Build it when | Watch out for |
|---|---|---|
| **Notification pacing** (quiet hours, fewer interruptions) | A second app sends notifications to the same people | It wants to know closeness, so decide on the device |
| **Search across instruments** | People have enough in two apps to lose something | Takes are private and Kinship's records are sealed, so a central index would break promises |
| **A shared outbox** | Two apps need the same delivery guarantees | Takes and Vox Pop's mobile app each have one, and they work differently |
| **Live audio** | Work on Dialer starts | Keep it out of Antiphony |
| **Moving `capture-kit` out of the Antiphony repo** | It needs its own release schedule | Two products use it already, and it's published separately, so there's no hurry |

## Changing this page

Settle a question by moving its answer up into the page and deleting it from Undecided. Record the reasoning in the repo it affects most.
