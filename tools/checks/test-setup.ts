import * as fc from 'fast-check';

// Every property test starts from the same seed, so a failure can be repeated
// (05-teststrategie.md, section 3).
fc.configureGlobal({ seed: 20_261_221 });
