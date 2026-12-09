# ReelGenAI public portfolio showcase

An additive static demonstration, not the authenticated React application. No API credentials, MongoDB, Redis, AI calls, worker jobs or Instagram access are used. The storyboard generator uses fixed templates; the progress button is a simulation. The fixed MP4 is an offline FFmpeg/eSpeak sample made for this showcase, not a live output of the ReelGenAI backend. All original client and server files remain untouched.

## Render setup
Create a **Static Site** from this repository, branch main, build command `node --test showcase-tests/storyboard.test.mjs`, publish directory `showcase`. Set `SKIP_INSTALL_DEPS=true`. No secrets. Confirm the free plan and review bandwidth limits; static sites do not use free web-service compute hours. Deploy after CI passes. Open the resulting URL and verify storyboard edits/export, fixed video playback, and the clearly labelled simulation. Browser interactions require manual verification. The full app remains available with the original local Docker setup.

## Full cloud application limitations
The Express API needs MongoDB and secrets; the BullMQ workers need a Redis endpoint and compute; TTS example uses Windows PowerShell and must use a configured Linux-compatible provider instead; footage defaults to a local library not present in the repo. External footage modules referenced by the loader were not found in the inspected main tree. Cloudinary and Meta publishing require separate configuration. Do not expose credentials or allow anonymous users to start real renders. A full live cloud generator is not part of this release.
