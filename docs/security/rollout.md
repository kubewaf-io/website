---
title: Roll out blocking
description: Run DetectionOnly, then switch the same Protection to Blocking.
---

# Roll out blocking

Create the Protection as `DetectionOnly`. The rules run and the request still returns 200. Watch the proxy log for the rule ids you will exclude. Then set `mode: Blocking`.

```yaml
spec:
  mode: DetectionOnly
```

A DetectionOnly Protection with the defaults scores 35, grade F. [Minimum score](/docs/security/minimum-score) rejects that if the floor is 60. Raise the floor only after you switch to Blocking, or allow DetectionOnly in the policy while you tune.

Exclusions you add in DetectionOnly still apply after you flip the mode. See [Exclusions](/docs/security/exclusions).
