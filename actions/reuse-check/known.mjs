// What the factory already has, and a line of code that gives away a second copy.
//
// Each pattern is tried against one line at a time, and has to be something nobody
// writes for another reason. A check that's often wrong gets ignored, so leave a
// pattern out rather than guess. `home` lists the repos where the code belongs.
//
// `use` says what to use instead. `shared: false` means it's been written more than
// once and has no shared home yet. Both are explained in FACTORY-INDEX.md.

export const known = [
  {
    id: 'recording',
    what: 'Recording from the microphone',
    pattern: /\bnew MediaRecorder\(/,
    use: '`useAudioRecorder` from `@phonicfactory/antiphony-capture-kit`',
    home: ['antiphony'],
  },
  {
    id: 'sign-in',
    what: 'Bluesky sign-in',
    pattern: /\bnew (Node|Browser|Workers)?OAuthClient\(/,
    use: '`@phonicfactory/atproto-cf-auth/server`',
    home: ['atproto-cf-auth'],
  },
  {
    id: 'service-auth',
    what: "Checking another service's signed call",
    pattern: /\bverifyJwt\(/,
    use: '`@phonicfactory/atproto-cf-auth/service-auth`',
    home: ['atproto-cf-auth'],
  },
  {
    id: 'speech',
    what: 'Transcribing or cleaning up speech',
    pattern: /@cf\/openai\/whisper|\/v1\/speech-to-text|\/v1\/audio-isolation|\barnndn=/,
    use: 'Antiphony, through `@phonicfactory/antiphony-client`',
    home: ['antiphony'],
  },
  {
    id: 'phone',
    what: 'Calling Twilio',
    pattern: /api\.twilio\.com|from ['"]twilio['"]/,
    use: 'Switchboard, through `@phonicfactory/switchboard-client`',
    home: ['switchboard'],
  },
  {
    id: 'audio-names',
    what: "Antiphony's record names, typed by hand",
    pattern: /=\s*['"]dev\.antiphony\.audio\.(post|transcript|assessment)['"]/,
    use: '`NSID` from `@phonicfactory/antiphony-shared/nsid`',
    home: ['antiphony'],
  },
  {
    id: 'service-identity',
    what: 'Making a service identity (`did.json` and its public key)',
    pattern: /\bformatMultikey\(|\btype: ['\"]Multikey['\"],/,
    use: '`@phonicfactory/atproto-cf-auth/service-auth`',
    shared: false,
    home: ['atproto-cf-auth'],
  },
  {
    id: 'antiphony-register',
    what: 'Registering with Antiphony and trying again',
    pattern: /dev\.antiphony\.tenant\.register/,
    use: '`@phonicfactory/antiphony-client`',
    shared: false,
    home: ['antiphony'],
  },
  {
    id: 'spaces',
    what: "Reading or writing a person's space",
    pattern: /['"`]com\.atproto\.(simple)?space\.(getRecord|listRecords|createRecord|putRecord|deleteRecord|getBlob|createSpace|getSpaceCredential|getDelegationToken)['"`]/,
    use: '`@phonicfactory/atproto-cf-auth/spaces`',
    shared: false,
    home: ['atproto-cf-auth'],
  },
  {
    id: 'account-lookup',
    what: 'Looking up account documents',
    pattern: /['"`]https:\/\/plc\.directory/,
    use: '`@phonicfactory/atproto-cf-auth/server`',
    shared: false,
    home: ['atproto-cf-auth'],
  },
];
