# Changelog

## [0.4.0](https://github.com/rubensedev/hot-start-gh/compare/hot-start-gh-v0.3.0...hot-start-gh-v0.4.0) (2026-12-07)


### Features

* **branches:** add the branching model as a layer ([32c2c8b](https://github.com/rubensedev/hot-start-gh/commit/32c2c8bc7f473e8a396849d6fa38e691307cb57f))
* **cli:** argument parser, package metadata and public documentation ([d6c4e8a](https://github.com/rubensedev/hot-start-gh/commit/d6c4e8a7a010053037f7d26e562cb88fd8ea79da))
* **cli:** ask the questionnaire in a terminal instead of silently taking defaults ([0deb707](https://github.com/rubensedev/hot-start-gh/commit/0deb70745f87d978cb40a5272837355cfe021502))
* core primitives for rendering, manifests and the questionnaire ([82f2814](https://github.com/rubensedev/hot-start-gh/commit/82f28142f38165b65ff2f6c9129d21370a857880))
* eight optional layers and the three commands that use them ([bfda6dc](https://github.com/rubensedev/hot-start-gh/commit/bfda6dc9a96c8f3c067d762b89c0faf1aeece021))
* **github:** drop Type checkboxes from the pull request template ([7acbcdd](https://github.com/rubensedev/hot-start-gh/commit/7acbcdda2573093583ec7f38ad9a929fc9ec5abb))
* **github:** drop Type checkboxes from the pull request template ([#47](https://github.com/rubensedev/hot-start-gh/issues/47)) ([e2aab45](https://github.com/rubensedev/hot-start-gh/commit/e2aab452747f1594b42051dafb31c5b6a22e2197))
* **hooks:** require the issue reference in the commit subject ([#6](https://github.com/rubensedev/hot-start-gh/issues/6)) ([a0c082f](https://github.com/rubensedev/hot-start-gh/commit/a0c082ffc5e0d0f4f53e3c595eff76c230c21676))
* **labels:** approve on an explicit order and record the words ([#15](https://github.com/rubensedev/hot-start-gh/issues/15), [#16](https://github.com/rubensedev/hot-start-gh/issues/16)) ([d873e35](https://github.com/rubensedev/hot-start-gh/commit/d873e35fbfe450cba979040130679de063049ff2))
* **labels:** approve on an explicit order, and record the words ([#15](https://github.com/rubensedev/hot-start-gh/issues/15)) ([55e3854](https://github.com/rubensedev/hot-start-gh/commit/55e3854862192928c57cc19fcb7ec94ef93cb746))
* **labels:** set status:done on close and restore triage on reopen ([#48](https://github.com/rubensedev/hot-start-gh/issues/48)) ([bf6f537](https://github.com/rubensedev/hot-start-gh/commit/bf6f5373f7a5504434c732bebc101682f326c1bf))
* **labels:** set status:done when an issue closes ([#48](https://github.com/rubensedev/hot-start-gh/issues/48)) ([fb86061](https://github.com/rubensedev/hot-start-gh/commit/fb860613cf581279c0697a8668cbf3307c2149ee))
* **labels:** stop auto-stamping priority and impact on intake ([#48](https://github.com/rubensedev/hot-start-gh/issues/48)) ([e48d4dc](https://github.com/rubensedev/hot-start-gh/commit/e48d4dc190b694876277fd93a60548e013ce35e4))
* **project:** add GitHub Autolink references setup ([#28](https://github.com/rubensedev/hot-start-gh/issues/28)) ([57a9f00](https://github.com/rubensedev/hot-start-gh/commit/57a9f00d1f637c1ca46578154b1f623f89198d7b))
* **project:** GitHub Autolink references + portable test runner ([#28](https://github.com/rubensedev/hot-start-gh/issues/28)) ([e0ae1b8](https://github.com/rubensedev/hot-start-gh/commit/e0ae1b84c95ca869ef2b6c4da2a705e914db7b5b))
* **project:** link PRs from closing keywords without default-branch merge ([#29](https://github.com/rubensedev/hot-start-gh/issues/29)) ([2225d42](https://github.com/rubensedev/hot-start-gh/commit/2225d426b8859b3b9f43f892fc181228f0f0a6cc))
* **project:** link PRs from closing keywords without default-branch merge ([#29](https://github.com/rubensedev/hot-start-gh/issues/29)) ([0ed60cf](https://github.com/rubensedev/hot-start-gh/commit/0ed60cf4a902d6fc197a34620bda327f4eb5aeca))
* **project:** make the triage board checkable and populatable ([#9](https://github.com/rubensedev/hot-start-gh/issues/9)) ([76ea387](https://github.com/rubensedev/hot-start-gh/commit/76ea387ba6bf65ae36345a991ecaec574a682c90))
* **project:** name the auto-add step and automate it when a token exists ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([0980758](https://github.com/rubensedev/hot-start-gh/commit/0980758b6f03889e83f743a8fd7486e23839feef))
* **project:** name the auto-add step and automate it when a token exists ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([a4da76d](https://github.com/rubensedev/hot-start-gh/commit/a4da76df987f7f5bc1b84a17260ce098f4931a90))
* **project:** the triage board can be checked and populated ([#9](https://github.com/rubensedev/hot-start-gh/issues/9)) ([495d6aa](https://github.com/rubensedev/hot-start-gh/commit/495d6aa5943b054f19ed96ac8fe52cf7c7babadb))
* **setup:** add GitHub-layer setup doctor with aggregated --check ([#31](https://github.com/rubensedev/hot-start-gh/issues/31)) ([41bf164](https://github.com/rubensedev/hot-start-gh/commit/41bf1643f20588f0d2421dbc2630fa954adcd65e))
* **setup:** add GitHub-layer setup doctor with aggregated --check ([#31](https://github.com/rubensedev/hot-start-gh/issues/31)) ([d3c5d85](https://github.com/rubensedev/hot-start-gh/commit/d3c5d85470f41ab68149accb0602e8357fdc3b14))
* **triage:** configurable priority and impact taxonomy with a choosable default ([#40](https://github.com/rubensedev/hot-start-gh/issues/40)) ([4d81bfd](https://github.com/rubensedev/hot-start-gh/commit/4d81bfd5a0f5c208e648d91d0afac793a2b1ed62))


### Fixes

* **agents:** remove remaining tasks/ history and empty template dir ([#45](https://github.com/rubensedev/hot-start-gh/issues/45)) ([f9e6129](https://github.com/rubensedev/hot-start-gh/commit/f9e61299dd3acff4c882b71c807501bfca974fe6))
* **agents:** stop shipping a tasks tracker that competes with ODD ([cefe22a](https://github.com/rubensedev/hot-start-gh/commit/cefe22a3e0650042dda49231bd702b3b1b920be7))
* **agents:** stop shipping a tasks tracker that competes with ODD ([#45](https://github.com/rubensedev/hot-start-gh/issues/45)) ([b280ffe](https://github.com/rubensedev/hot-start-gh/commit/b280ffe8a76b64a38c75e42f0748ff1e95eaf4fe))
* **ci:** refuse a command the scaffold cannot honour, instead of a red pipeline ([#9](https://github.com/rubensedev/hot-start-gh/issues/9)) ([24abdb3](https://github.com/rubensedev/hot-start-gh/commit/24abdb3d2d3cb8dce1d4dd7bbbdb841c89ad0257))
* **ci:** refuse a command the scaffold cannot honour, instead of a red pipeline ([#9](https://github.com/rubensedev/hot-start-gh/issues/9)) ([fa8c1f5](https://github.com/rubensedev/hot-start-gh/commit/fa8c1f549238e2e0b9d890092ca944fddaa226f5))
* **cli,ci:** portable git init and single Node version source ([#33](https://github.com/rubensedev/hot-start-gh/issues/33), [#34](https://github.com/rubensedev/hot-start-gh/issues/34), [#35](https://github.com/rubensedev/hot-start-gh/issues/35)) ([b843fef](https://github.com/rubensedev/hot-start-gh/commit/b843fef16c5d1e82b582b4bba7f2ff652a64d846))
* **cli:** make git init portable and drop redundant next steps ([#34](https://github.com/rubensedev/hot-start-gh/issues/34)) ([5fcdf51](https://github.com/rubensedev/hot-start-gh/commit/5fcdf51b494d340ae1f0b464b1e642d18fdfcfa5))
* **cli:** reject unknown options and flags that belong to another command ([552373c](https://github.com/rubensedev/hot-start-gh/commit/552373cf560e6b240cfdbe9b678166b0e45fb631))
* **configure:** keep stored answers and stop orphaning managed files ([26f22dc](https://github.com/rubensedev/hot-start-gh/commit/26f22dcf93679eddf043fe55c27473d86d5a40b2))
* **docs:** ship English-only documentation corpus ([#32](https://github.com/rubensedev/hot-start-gh/issues/32)) ([2e4e89d](https://github.com/rubensedev/hot-start-gh/commit/2e4e89d516e119842a9afa5e48ce3c3fee7609bf))
* **docs:** ship English-only documentation corpus ([#32](https://github.com/rubensedev/hot-start-gh/issues/32)) ([ec18df2](https://github.com/rubensedev/hot-start-gh/commit/ec18df228affbc4cdbfc678a767cab3428d97e22))
* **labels:** absorb triage zero-job failures on push ([#55](https://github.com/rubensedev/hot-start-gh/issues/55)) ([5eed51b](https://github.com/rubensedev/hot-start-gh/commit/5eed51bd0d036b72a84e9cbc338af4223bdbe689))
* **labels:** escape the project title before it reaches the workflow ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([e7df905](https://github.com/rubensedev/hot-start-gh/commit/e7df905e1448e8f151f4480f89f91e912ec11359))
* **labels:** escape the project title before it reaches the workflow ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([ff44e97](https://github.com/rubensedev/hot-start-gh/commit/ff44e9748a9f0edab658a55dcd03753afa9880ba))
* **labels:** fail loudly when the board step cannot reach the project ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([f9180d7](https://github.com/rubensedev/hot-start-gh/commit/f9180d7f38edf8e44624036775f407a3903ee9fa))
* **labels:** fail loudly when the board step cannot reach the project ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([3d42e25](https://github.com/rubensedev/hot-start-gh/commit/3d42e25ad9a83e5559fc5db902bc9d1007d463cd))
* **labels:** make triage.yml parse again after status:done ([#55](https://github.com/rubensedev/hot-start-gh/issues/55)) ([d8e61c7](https://github.com/rubensedev/hot-start-gh/commit/d8e61c7a2b1309d5b1f59f8bf265103830b789ab))
* **labels:** mark every new issue for triage, whatever path it came from ([#13](https://github.com/rubensedev/hot-start-gh/issues/13)) ([5712195](https://github.com/rubensedev/hot-start-gh/commit/57121952743e87849727db5a98db0e45054a81fa))
* **labels:** mark every new issue for triage, whatever path it came from ([#13](https://github.com/rubensedev/hot-start-gh/issues/13)) ([cffe72d](https://github.com/rubensedev/hot-start-gh/commit/cffe72d4be1c0ff7076682cdb9f0c3cc0d2dc816))
* **labels:** never leave an issue with two status labels ([#26](https://github.com/rubensedev/hot-start-gh/issues/26)) ([e24f2ee](https://github.com/rubensedev/hot-start-gh/commit/e24f2ee6b45722d9a90d9bfb4689435b4fe3c06d))
* **labels:** never leave an issue with two status labels ([#26](https://github.com/rubensedev/hot-start-gh/issues/26)) ([80791f1](https://github.com/rubensedev/hot-start-gh/commit/80791f13529cc85755fe322f5dd8b2233540bbb0))
* **labels:** quote triage status:done run so YAML parses ([#55](https://github.com/rubensedev/hot-start-gh/issues/55)) ([9d498e1](https://github.com/rubensedev/hot-start-gh/commit/9d498e11209ec8c5e311cb98cf2a2c09b9e3ef10))
* **manifest:** record a hash that survives a line-ending rewrite ([#16](https://github.com/rubensedev/hot-start-gh/issues/16)) ([d7999f7](https://github.com/rubensedev/hot-start-gh/commit/d7999f71e90c8a9cf17c7815c20d06ef604195eb))
* **release:** pin the branch release-please releases ([#36](https://github.com/rubensedev/hot-start-gh/issues/36)) ([d1bd73e](https://github.com/rubensedev/hot-start-gh/commit/d1bd73ee50145ca472a301236c63a238265dfab9))
* **release:** pin the branch release-please releases, so the version can move ([#36](https://github.com/rubensedev/hot-start-gh/issues/36)) ([450e7be](https://github.com/rubensedev/hot-start-gh/commit/450e7be60b04155194f99c343f352ba8e88cd35a))
* **test:** run the suite through a portable file discovery runner ([#28](https://github.com/rubensedev/hot-start-gh/issues/28)) ([56048ec](https://github.com/rubensedev/hot-start-gh/commit/56048eca6c051a2d3a5468e1db942e5ff328257c))
* **tools:** quote gh arguments so the setup scripts work on Windows ([#7](https://github.com/rubensedev/hot-start-gh/issues/7)) ([53fe799](https://github.com/rubensedev/hot-start-gh/commit/53fe799eacddc20109da97ee97574946c4d12cff))
* **upgrade:** record the version that produced an unchanged baseline ([c78f31e](https://github.com/rubensedev/hot-start-gh/commit/c78f31e0bcf2b24e5589f585661d109cc9c622cb))
* **upgrade:** repair baselines, honour the hash, and let records converge ([326e104](https://github.com/rubensedev/hot-start-gh/commit/326e10447f623f1eca1fdceb1a77fbc02ee61d52))


### Refactoring

* rename the package and everything it generates to deving-base ([e4c92cb](https://github.com/rubensedev/hot-start-gh/commit/e4c92cb9385ca6218eab5d4373c9c216338a8fb3))
* rename the project to cold-start ([d734f6e](https://github.com/rubensedev/hot-start-gh/commit/d734f6ed53b3a89bf379814f7ac7162df015fe86))
* rename the project to hot-start-gh ([78c8554](https://github.com/rubensedev/hot-start-gh/commit/78c85543a75e57b2487f5ba1abb163a40ad24c61))
* **tools:** make gh tools testable with an injected seam ([#37](https://github.com/rubensedev/hot-start-gh/issues/37)) ([edfb066](https://github.com/rubensedev/hot-start-gh/commit/edfb066fcb0f3a638e6b57a77c95a4d7417ee779))
* **tools:** testable gh tools, runbook, configurable triage taxonomy ([#37](https://github.com/rubensedev/hot-start-gh/issues/37), [#30](https://github.com/rubensedev/hot-start-gh/issues/30), [#40](https://github.com/rubensedev/hot-start-gh/issues/40)) ([c4d16c6](https://github.com/rubensedev/hot-start-gh/commit/c4d16c6c0ba80a0fa8eb1af316eb859bf3715a17))


### Documentation

* **branches:** explain what happens when gh and the hook both delete the branch ([6a8d0f6](https://github.com/rubensedev/hot-start-gh/commit/6a8d0f67f5d7ba8067b9b119155c8cba082d12b8))
* **branches:** the hook and gh pr --delete-branch cannot both delete the branch ([d1b62ab](https://github.com/rubensedev/hot-start-gh/commit/d1b62ab4b1b9f7feaa3ab6ba360b879fb2ee3165))
* make the README describe what the upgrade actually does ([15a8d48](https://github.com/rubensedev/hot-start-gh/commit/15a8d48d1aa76ee7e15de53f595584be4839936e))
* **odd:** mark [#29](https://github.com/rubensedev/hot-start-gh/issues/29) tasks done with PR evidence ([#29](https://github.com/rubensedev/hot-start-gh/issues/29)) ([10c4373](https://github.com/rubensedev/hot-start-gh/commit/10c437355e57d0b70af6c5f8e26ccdb4e031d4a8))
* **odd:** mark PR [#46](https://github.com/rubensedev/hot-start-gh/issues/46) as opened for agents ODD fix ([#45](https://github.com/rubensedev/hot-start-gh/issues/45)) ([6299631](https://github.com/rubensedev/hot-start-gh/commit/62996315cdfd66a8ae50866c295dab04d54d592e))
* **odd:** record commit evidence for agents ODD alignment ([#45](https://github.com/rubensedev/hot-start-gh/issues/45)) ([7cc3a8d](https://github.com/rubensedev/hot-start-gh/commit/7cc3a8d291619d1106795674c342549b29b43564))
* **project:** add an agent-facing runbook for the manual GitHub setup ([#30](https://github.com/rubensedev/hot-start-gh/issues/30)) ([e052ea5](https://github.com/rubensedev/hot-start-gh/commit/e052ea54aa2a64391089c30ea525499aec2a258d))
* **project:** say which branch convention pays for the linked pull request column ([#23](https://github.com/rubensedev/hot-start-gh/issues/23)) ([b9f6cca](https://github.com/rubensedev/hot-start-gh/commit/b9f6ccabe831caf4ac58af05797adde8e176ad18))
* **project:** say which branch convention pays for the linked pull request column ([#23](https://github.com/rubensedev/hot-start-gh/issues/23)) ([fc55aba](https://github.com/rubensedev/hot-start-gh/commit/fc55abad94d85327c4b94566600382dd42a56489))
* record the delivery evidence and the two decisions that changed ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([fa4d2e6](https://github.com/rubensedev/hot-start-gh/commit/fa4d2e6456117d4987899988a94426bdbdb849b9))
* **tasks:** record PR [#44](https://github.com/rubensedev/hot-start-gh/issues/44) CI success in the agent handoff ([#28](https://github.com/rubensedev/hot-start-gh/issues/28)) ([864de60](https://github.com/rubensedev/hot-start-gh/commit/864de601f58f67fbc5e50c871d89c03f8bbda533))
* **tasks:** record the delivery review of [#1](https://github.com/rubensedev/hot-start-gh/issues/1) and the finding behind [#9](https://github.com/rubensedev/hot-start-gh/issues/9) ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([a162be3](https://github.com/rubensedev/hot-start-gh/commit/a162be35ca75d85deaa51be5fb5d65667baf0d6a))


### Chores

* **ci:** pin Node from one source and always set it up ([#33](https://github.com/rubensedev/hot-start-gh/issues/33)) ([766a314](https://github.com/rubensedev/hot-start-gh/commit/766a314dba88516d34c0cfb11f2ebeca76b55723))
* let the package generate its own base ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([a2cc2b4](https://github.com/rubensedev/hot-start-gh/commit/a2cc2b4706041e8d34251e9a47d013847f9864d2))
* **main:** release 0.3.0 ([b222695](https://github.com/rubensedev/hot-start-gh/commit/b222695c97074959f14f5fbd536f8c3caee4b812))
* **main:** release hot-start-gh 0.3.0 ([40a5ac2](https://github.com/rubensedev/hot-start-gh/commit/40a5ac2be9127127a4e2069f65900f031b3aba27))
* **release:** bootstrap main from develop for first release ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([a30bc31](https://github.com/rubensedev/hot-start-gh/commit/a30bc319861970ad5deb806026bc16e673da7774))
* **release:** bootstrap main from develop for first release ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([829b96c](https://github.com/rubensedev/hot-start-gh/commit/829b96c9fa853fc346ae0a74eb7c8edac2bfaf26))
* remove tasks/ copy of the agent handoff report [no-issue] ([fb0250e](https://github.com/rubensedev/hot-start-gh/commit/fb0250ea41baa76481db4b7baf08634776ecfc51))
* remove temporary agent handoff report [no-issue] ([0336772](https://github.com/rubensedev/hot-start-gh/commit/0336772f07cf93952bdd10c8fbb017ef54598943))
* **setup:** resolve develop conflicts for setup doctor ([#31](https://github.com/rubensedev/hot-start-gh/issues/31)) ([ddc743d](https://github.com/rubensedev/hot-start-gh/commit/ddc743ddef8c30c9ae71b89c2996fe6537c32568))


### Continuous integration

* drop the hand-written workflow that duplicated the generated one ([8f275d8](https://github.com/rubensedev/hot-start-gh/commit/8f275d892067dfca5956e381aa805b9dddf43e22))

## [0.3.0](https://github.com/rubensedev/hot-start-gh/compare/hot-start-gh-v0.2.0...hot-start-gh-v0.3.0) (2026-12-06)


### Features

* **branches:** add the branching model as a layer ([32c2c8b](https://github.com/rubensedev/hot-start-gh/commit/32c2c8bc7f473e8a396849d6fa38e691307cb57f))
* **cli:** argument parser, package metadata and public documentation ([d6c4e8a](https://github.com/rubensedev/hot-start-gh/commit/d6c4e8a7a010053037f7d26e562cb88fd8ea79da))
* **cli:** ask the questionnaire in a terminal instead of silently taking defaults ([0deb707](https://github.com/rubensedev/hot-start-gh/commit/0deb70745f87d978cb40a5272837355cfe021502))
* core primitives for rendering, manifests and the questionnaire ([82f2814](https://github.com/rubensedev/hot-start-gh/commit/82f28142f38165b65ff2f6c9129d21370a857880))
* eight optional layers and the three commands that use them ([bfda6dc](https://github.com/rubensedev/hot-start-gh/commit/bfda6dc9a96c8f3c067d762b89c0faf1aeece021))
* **github:** drop Type checkboxes from the pull request template ([7acbcdd](https://github.com/rubensedev/hot-start-gh/commit/7acbcdda2573093583ec7f38ad9a929fc9ec5abb))
* **github:** drop Type checkboxes from the pull request template ([#47](https://github.com/rubensedev/hot-start-gh/issues/47)) ([e2aab45](https://github.com/rubensedev/hot-start-gh/commit/e2aab452747f1594b42051dafb31c5b6a22e2197))
* **hooks:** require the issue reference in the commit subject ([#6](https://github.com/rubensedev/hot-start-gh/issues/6)) ([a0c082f](https://github.com/rubensedev/hot-start-gh/commit/a0c082ffc5e0d0f4f53e3c595eff76c230c21676))
* **labels:** approve on an explicit order and record the words ([#15](https://github.com/rubensedev/hot-start-gh/issues/15), [#16](https://github.com/rubensedev/hot-start-gh/issues/16)) ([d873e35](https://github.com/rubensedev/hot-start-gh/commit/d873e35fbfe450cba979040130679de063049ff2))
* **labels:** approve on an explicit order, and record the words ([#15](https://github.com/rubensedev/hot-start-gh/issues/15)) ([55e3854](https://github.com/rubensedev/hot-start-gh/commit/55e3854862192928c57cc19fcb7ec94ef93cb746))
* **labels:** set status:done on close and restore triage on reopen ([#48](https://github.com/rubensedev/hot-start-gh/issues/48)) ([bf6f537](https://github.com/rubensedev/hot-start-gh/commit/bf6f5373f7a5504434c732bebc101682f326c1bf))
* **labels:** set status:done when an issue closes ([#48](https://github.com/rubensedev/hot-start-gh/issues/48)) ([fb86061](https://github.com/rubensedev/hot-start-gh/commit/fb860613cf581279c0697a8668cbf3307c2149ee))
* **labels:** stop auto-stamping priority and impact on intake ([#48](https://github.com/rubensedev/hot-start-gh/issues/48)) ([e48d4dc](https://github.com/rubensedev/hot-start-gh/commit/e48d4dc190b694876277fd93a60548e013ce35e4))
* **project:** add GitHub Autolink references setup ([#28](https://github.com/rubensedev/hot-start-gh/issues/28)) ([57a9f00](https://github.com/rubensedev/hot-start-gh/commit/57a9f00d1f637c1ca46578154b1f623f89198d7b))
* **project:** GitHub Autolink references + portable test runner ([#28](https://github.com/rubensedev/hot-start-gh/issues/28)) ([e0ae1b8](https://github.com/rubensedev/hot-start-gh/commit/e0ae1b84c95ca869ef2b6c4da2a705e914db7b5b))
* **project:** link PRs from closing keywords without default-branch merge ([#29](https://github.com/rubensedev/hot-start-gh/issues/29)) ([2225d42](https://github.com/rubensedev/hot-start-gh/commit/2225d426b8859b3b9f43f892fc181228f0f0a6cc))
* **project:** link PRs from closing keywords without default-branch merge ([#29](https://github.com/rubensedev/hot-start-gh/issues/29)) ([0ed60cf](https://github.com/rubensedev/hot-start-gh/commit/0ed60cf4a902d6fc197a34620bda327f4eb5aeca))
* **project:** make the triage board checkable and populatable ([#9](https://github.com/rubensedev/hot-start-gh/issues/9)) ([76ea387](https://github.com/rubensedev/hot-start-gh/commit/76ea387ba6bf65ae36345a991ecaec574a682c90))
* **project:** name the auto-add step and automate it when a token exists ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([0980758](https://github.com/rubensedev/hot-start-gh/commit/0980758b6f03889e83f743a8fd7486e23839feef))
* **project:** name the auto-add step and automate it when a token exists ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([a4da76d](https://github.com/rubensedev/hot-start-gh/commit/a4da76df987f7f5bc1b84a17260ce098f4931a90))
* **project:** the triage board can be checked and populated ([#9](https://github.com/rubensedev/hot-start-gh/issues/9)) ([495d6aa](https://github.com/rubensedev/hot-start-gh/commit/495d6aa5943b054f19ed96ac8fe52cf7c7babadb))
* **setup:** add GitHub-layer setup doctor with aggregated --check ([#31](https://github.com/rubensedev/hot-start-gh/issues/31)) ([41bf164](https://github.com/rubensedev/hot-start-gh/commit/41bf1643f20588f0d2421dbc2630fa954adcd65e))
* **setup:** add GitHub-layer setup doctor with aggregated --check ([#31](https://github.com/rubensedev/hot-start-gh/issues/31)) ([d3c5d85](https://github.com/rubensedev/hot-start-gh/commit/d3c5d85470f41ab68149accb0602e8357fdc3b14))
* **triage:** configurable priority and impact taxonomy with a choosable default ([#40](https://github.com/rubensedev/hot-start-gh/issues/40)) ([4d81bfd](https://github.com/rubensedev/hot-start-gh/commit/4d81bfd5a0f5c208e648d91d0afac793a2b1ed62))


### Fixes

* **agents:** remove remaining tasks/ history and empty template dir ([#45](https://github.com/rubensedev/hot-start-gh/issues/45)) ([f9e6129](https://github.com/rubensedev/hot-start-gh/commit/f9e61299dd3acff4c882b71c807501bfca974fe6))
* **agents:** stop shipping a tasks tracker that competes with ODD ([cefe22a](https://github.com/rubensedev/hot-start-gh/commit/cefe22a3e0650042dda49231bd702b3b1b920be7))
* **agents:** stop shipping a tasks tracker that competes with ODD ([#45](https://github.com/rubensedev/hot-start-gh/issues/45)) ([b280ffe](https://github.com/rubensedev/hot-start-gh/commit/b280ffe8a76b64a38c75e42f0748ff1e95eaf4fe))
* **ci:** refuse a command the scaffold cannot honour, instead of a red pipeline ([#9](https://github.com/rubensedev/hot-start-gh/issues/9)) ([24abdb3](https://github.com/rubensedev/hot-start-gh/commit/24abdb3d2d3cb8dce1d4dd7bbbdb841c89ad0257))
* **ci:** refuse a command the scaffold cannot honour, instead of a red pipeline ([#9](https://github.com/rubensedev/hot-start-gh/issues/9)) ([fa8c1f5](https://github.com/rubensedev/hot-start-gh/commit/fa8c1f549238e2e0b9d890092ca944fddaa226f5))
* **cli,ci:** portable git init and single Node version source ([#33](https://github.com/rubensedev/hot-start-gh/issues/33), [#34](https://github.com/rubensedev/hot-start-gh/issues/34), [#35](https://github.com/rubensedev/hot-start-gh/issues/35)) ([b843fef](https://github.com/rubensedev/hot-start-gh/commit/b843fef16c5d1e82b582b4bba7f2ff652a64d846))
* **cli:** make git init portable and drop redundant next steps ([#34](https://github.com/rubensedev/hot-start-gh/issues/34)) ([5fcdf51](https://github.com/rubensedev/hot-start-gh/commit/5fcdf51b494d340ae1f0b464b1e642d18fdfcfa5))
* **cli:** reject unknown options and flags that belong to another command ([552373c](https://github.com/rubensedev/hot-start-gh/commit/552373cf560e6b240cfdbe9b678166b0e45fb631))
* **configure:** keep stored answers and stop orphaning managed files ([26f22dc](https://github.com/rubensedev/hot-start-gh/commit/26f22dcf93679eddf043fe55c27473d86d5a40b2))
* **docs:** ship English-only documentation corpus ([#32](https://github.com/rubensedev/hot-start-gh/issues/32)) ([2e4e89d](https://github.com/rubensedev/hot-start-gh/commit/2e4e89d516e119842a9afa5e48ce3c3fee7609bf))
* **docs:** ship English-only documentation corpus ([#32](https://github.com/rubensedev/hot-start-gh/issues/32)) ([ec18df2](https://github.com/rubensedev/hot-start-gh/commit/ec18df228affbc4cdbfc678a767cab3428d97e22))
* **labels:** absorb triage zero-job failures on push ([#55](https://github.com/rubensedev/hot-start-gh/issues/55)) ([5eed51b](https://github.com/rubensedev/hot-start-gh/commit/5eed51bd0d036b72a84e9cbc338af4223bdbe689))
* **labels:** escape the project title before it reaches the workflow ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([e7df905](https://github.com/rubensedev/hot-start-gh/commit/e7df905e1448e8f151f4480f89f91e912ec11359))
* **labels:** escape the project title before it reaches the workflow ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([ff44e97](https://github.com/rubensedev/hot-start-gh/commit/ff44e9748a9f0edab658a55dcd03753afa9880ba))
* **labels:** fail loudly when the board step cannot reach the project ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([f9180d7](https://github.com/rubensedev/hot-start-gh/commit/f9180d7f38edf8e44624036775f407a3903ee9fa))
* **labels:** fail loudly when the board step cannot reach the project ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([3d42e25](https://github.com/rubensedev/hot-start-gh/commit/3d42e25ad9a83e5559fc5db902bc9d1007d463cd))
* **labels:** make triage.yml parse again after status:done ([#55](https://github.com/rubensedev/hot-start-gh/issues/55)) ([d8e61c7](https://github.com/rubensedev/hot-start-gh/commit/d8e61c7a2b1309d5b1f59f8bf265103830b789ab))
* **labels:** mark every new issue for triage, whatever path it came from ([#13](https://github.com/rubensedev/hot-start-gh/issues/13)) ([5712195](https://github.com/rubensedev/hot-start-gh/commit/57121952743e87849727db5a98db0e45054a81fa))
* **labels:** mark every new issue for triage, whatever path it came from ([#13](https://github.com/rubensedev/hot-start-gh/issues/13)) ([cffe72d](https://github.com/rubensedev/hot-start-gh/commit/cffe72d4be1c0ff7076682cdb9f0c3cc0d2dc816))
* **labels:** never leave an issue with two status labels ([#26](https://github.com/rubensedev/hot-start-gh/issues/26)) ([e24f2ee](https://github.com/rubensedev/hot-start-gh/commit/e24f2ee6b45722d9a90d9bfb4689435b4fe3c06d))
* **labels:** never leave an issue with two status labels ([#26](https://github.com/rubensedev/hot-start-gh/issues/26)) ([80791f1](https://github.com/rubensedev/hot-start-gh/commit/80791f13529cc85755fe322f5dd8b2233540bbb0))
* **labels:** quote triage status:done run so YAML parses ([#55](https://github.com/rubensedev/hot-start-gh/issues/55)) ([9d498e1](https://github.com/rubensedev/hot-start-gh/commit/9d498e11209ec8c5e311cb98cf2a2c09b9e3ef10))
* **manifest:** record a hash that survives a line-ending rewrite ([#16](https://github.com/rubensedev/hot-start-gh/issues/16)) ([d7999f7](https://github.com/rubensedev/hot-start-gh/commit/d7999f71e90c8a9cf17c7815c20d06ef604195eb))
* **release:** pin the branch release-please releases ([#36](https://github.com/rubensedev/hot-start-gh/issues/36)) ([d1bd73e](https://github.com/rubensedev/hot-start-gh/commit/d1bd73ee50145ca472a301236c63a238265dfab9))
* **release:** pin the branch release-please releases, so the version can move ([#36](https://github.com/rubensedev/hot-start-gh/issues/36)) ([450e7be](https://github.com/rubensedev/hot-start-gh/commit/450e7be60b04155194f99c343f352ba8e88cd35a))
* **test:** run the suite through a portable file discovery runner ([#28](https://github.com/rubensedev/hot-start-gh/issues/28)) ([56048ec](https://github.com/rubensedev/hot-start-gh/commit/56048eca6c051a2d3a5468e1db942e5ff328257c))
* **tools:** quote gh arguments so the setup scripts work on Windows ([#7](https://github.com/rubensedev/hot-start-gh/issues/7)) ([53fe799](https://github.com/rubensedev/hot-start-gh/commit/53fe799eacddc20109da97ee97574946c4d12cff))
* **upgrade:** record the version that produced an unchanged baseline ([c78f31e](https://github.com/rubensedev/hot-start-gh/commit/c78f31e0bcf2b24e5589f585661d109cc9c622cb))
* **upgrade:** repair baselines, honour the hash, and let records converge ([326e104](https://github.com/rubensedev/hot-start-gh/commit/326e10447f623f1eca1fdceb1a77fbc02ee61d52))


### Refactoring

* rename the package and everything it generates to deving-base ([e4c92cb](https://github.com/rubensedev/hot-start-gh/commit/e4c92cb9385ca6218eab5d4373c9c216338a8fb3))
* rename the project to cold-start ([d734f6e](https://github.com/rubensedev/hot-start-gh/commit/d734f6ed53b3a89bf379814f7ac7162df015fe86))
* rename the project to hot-start-gh ([78c8554](https://github.com/rubensedev/hot-start-gh/commit/78c85543a75e57b2487f5ba1abb163a40ad24c61))
* **tools:** make gh tools testable with an injected seam ([#37](https://github.com/rubensedev/hot-start-gh/issues/37)) ([edfb066](https://github.com/rubensedev/hot-start-gh/commit/edfb066fcb0f3a638e6b57a77c95a4d7417ee779))
* **tools:** testable gh tools, runbook, configurable triage taxonomy ([#37](https://github.com/rubensedev/hot-start-gh/issues/37), [#30](https://github.com/rubensedev/hot-start-gh/issues/30), [#40](https://github.com/rubensedev/hot-start-gh/issues/40)) ([c4d16c6](https://github.com/rubensedev/hot-start-gh/commit/c4d16c6c0ba80a0fa8eb1af316eb859bf3715a17))


### Documentation

* **branches:** explain what happens when gh and the hook both delete the branch ([6a8d0f6](https://github.com/rubensedev/hot-start-gh/commit/6a8d0f67f5d7ba8067b9b119155c8cba082d12b8))
* **branches:** the hook and gh pr --delete-branch cannot both delete the branch ([d1b62ab](https://github.com/rubensedev/hot-start-gh/commit/d1b62ab4b1b9f7feaa3ab6ba360b879fb2ee3165))
* make the README describe what the upgrade actually does ([15a8d48](https://github.com/rubensedev/hot-start-gh/commit/15a8d48d1aa76ee7e15de53f595584be4839936e))
* **odd:** mark [#29](https://github.com/rubensedev/hot-start-gh/issues/29) tasks done with PR evidence ([#29](https://github.com/rubensedev/hot-start-gh/issues/29)) ([10c4373](https://github.com/rubensedev/hot-start-gh/commit/10c437355e57d0b70af6c5f8e26ccdb4e031d4a8))
* **odd:** mark PR [#46](https://github.com/rubensedev/hot-start-gh/issues/46) as opened for agents ODD fix ([#45](https://github.com/rubensedev/hot-start-gh/issues/45)) ([6299631](https://github.com/rubensedev/hot-start-gh/commit/62996315cdfd66a8ae50866c295dab04d54d592e))
* **odd:** record commit evidence for agents ODD alignment ([#45](https://github.com/rubensedev/hot-start-gh/issues/45)) ([7cc3a8d](https://github.com/rubensedev/hot-start-gh/commit/7cc3a8d291619d1106795674c342549b29b43564))
* **project:** add an agent-facing runbook for the manual GitHub setup ([#30](https://github.com/rubensedev/hot-start-gh/issues/30)) ([e052ea5](https://github.com/rubensedev/hot-start-gh/commit/e052ea54aa2a64391089c30ea525499aec2a258d))
* **project:** say which branch convention pays for the linked pull request column ([#23](https://github.com/rubensedev/hot-start-gh/issues/23)) ([b9f6cca](https://github.com/rubensedev/hot-start-gh/commit/b9f6ccabe831caf4ac58af05797adde8e176ad18))
* **project:** say which branch convention pays for the linked pull request column ([#23](https://github.com/rubensedev/hot-start-gh/issues/23)) ([fc55aba](https://github.com/rubensedev/hot-start-gh/commit/fc55abad94d85327c4b94566600382dd42a56489))
* record the delivery evidence and the two decisions that changed ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([fa4d2e6](https://github.com/rubensedev/hot-start-gh/commit/fa4d2e6456117d4987899988a94426bdbdb849b9))
* **tasks:** record PR [#44](https://github.com/rubensedev/hot-start-gh/issues/44) CI success in the agent handoff ([#28](https://github.com/rubensedev/hot-start-gh/issues/28)) ([864de60](https://github.com/rubensedev/hot-start-gh/commit/864de601f58f67fbc5e50c871d89c03f8bbda533))
* **tasks:** record the delivery review of [#1](https://github.com/rubensedev/hot-start-gh/issues/1) and the finding behind [#9](https://github.com/rubensedev/hot-start-gh/issues/9) ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([a162be3](https://github.com/rubensedev/hot-start-gh/commit/a162be35ca75d85deaa51be5fb5d65667baf0d6a))


### Chores

* **ci:** pin Node from one source and always set it up ([#33](https://github.com/rubensedev/hot-start-gh/issues/33)) ([766a314](https://github.com/rubensedev/hot-start-gh/commit/766a314dba88516d34c0cfb11f2ebeca76b55723))
* let the package generate its own base ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([a2cc2b4](https://github.com/rubensedev/hot-start-gh/commit/a2cc2b4706041e8d34251e9a47d013847f9864d2))
* **release:** bootstrap main from develop for first release ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([a30bc31](https://github.com/rubensedev/hot-start-gh/commit/a30bc319861970ad5deb806026bc16e673da7774))
* **release:** bootstrap main from develop for first release ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([829b96c](https://github.com/rubensedev/hot-start-gh/commit/829b96c9fa853fc346ae0a74eb7c8edac2bfaf26))
* remove tasks/ copy of the agent handoff report [no-issue] ([fb0250e](https://github.com/rubensedev/hot-start-gh/commit/fb0250ea41baa76481db4b7baf08634776ecfc51))
* remove temporary agent handoff report [no-issue] ([0336772](https://github.com/rubensedev/hot-start-gh/commit/0336772f07cf93952bdd10c8fbb017ef54598943))
* **setup:** resolve develop conflicts for setup doctor ([#31](https://github.com/rubensedev/hot-start-gh/issues/31)) ([ddc743d](https://github.com/rubensedev/hot-start-gh/commit/ddc743ddef8c30c9ae71b89c2996fe6537c32568))


### Continuous integration

* drop the hand-written workflow that duplicated the generated one ([8f275d8](https://github.com/rubensedev/hot-start-gh/commit/8f275d892067dfca5956e381aa805b9dddf43e22))

## Changelog
