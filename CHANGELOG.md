# Changelog

## [0.7.0](https://github.com/rubensedev/hot-start-gh/compare/v0.6.0...v0.7.0) (2026-12-08)


### Features

* **branches:** add the branching model as a layer ([32c2c8b](https://github.com/rubensedev/hot-start-gh/commit/32c2c8bc7f473e8a396849d6fa38e691307cb57f))
* **cli:** argument parser, package metadata and public documentation ([d6c4e8a](https://github.com/rubensedev/hot-start-gh/commit/d6c4e8a7a010053037f7d26e562cb88fd8ea79da))
* **cli:** ask the questionnaire in a terminal instead of silently taking defaults ([0deb707](https://github.com/rubensedev/hot-start-gh/commit/0deb70745f87d978cb40a5272837355cfe021502))
* **cli:** one JSON document on stdout and generate the help from the question table ([#100](https://github.com/rubensedev/hot-start-gh/issues/100)) ([3a7a1c1](https://github.com/rubensedev/hot-start-gh/commit/3a7a1c12cc7bb2ead647a63ab233dc71cc92461e))
* **cli:** one JSON document on stdout and generated help ([#100](https://github.com/rubensedev/hot-start-gh/issues/100)) ([a868583](https://github.com/rubensedev/hot-start-gh/commit/a868583efb7098ed0a8ba621181ef6227742ff91))
* **cli:** re-ask any invalid answer on the spot and stop asking the test, lint and build commands ([#126](https://github.com/rubensedev/hot-start-gh/issues/126)) ([#128](https://github.com/rubensedev/hot-start-gh/issues/128)) ([3780b8a](https://github.com/rubensedev/hot-start-gh/commit/3780b8a091b770e750f2207da4fd86d791f09b44))
* **configure:** detect scripts, preview with --print and keep docs.yml coherent ([#95](https://github.com/rubensedev/hot-start-gh/issues/95), [#97](https://github.com/rubensedev/hot-start-gh/issues/97), [#99](https://github.com/rubensedev/hot-start-gh/issues/99)) ([1830355](https://github.com/rubensedev/hot-start-gh/commit/183035533395171214ee91088494eb2965b4176c))
* **configure:** detect scripts, preview with --print and keep the docs workflow coherent ([#95](https://github.com/rubensedev/hot-start-gh/issues/95)) ([5d7f24e](https://github.com/rubensedev/hot-start-gh/commit/5d7f24ec5e9ff6cbf2ed9498396998a395f84aa9))
* core primitives for rendering, manifests and the questionnaire ([82f2814](https://github.com/rubensedev/hot-start-gh/commit/82f28142f38165b65ff2f6c9129d21370a857880))
* **docs:** ship a .gitattributes that keeps text and hooks on LF ([#85](https://github.com/rubensedev/hot-start-gh/issues/85)) ([e149df5](https://github.com/rubensedev/hot-start-gh/commit/e149df52eae810353368e5049adeeacbe42145d2))
* eight optional layers and the three commands that use them ([bfda6dc](https://github.com/rubensedev/hot-start-gh/commit/bfda6dc9a96c8f3c067d762b89c0faf1aeece021))
* **github:** drop Type checkboxes from the pull request template ([7acbcdd](https://github.com/rubensedev/hot-start-gh/commit/7acbcdda2573093583ec7f38ad9a929fc9ec5abb))
* **github:** drop Type checkboxes from the pull request template ([#47](https://github.com/rubensedev/hot-start-gh/issues/47)) ([e2aab45](https://github.com/rubensedev/hot-start-gh/commit/e2aab452747f1594b42051dafb31c5b6a22e2197))
* **hooks:** require the issue reference in the commit subject ([#6](https://github.com/rubensedev/hot-start-gh/issues/6)) ([a0c082f](https://github.com/rubensedev/hot-start-gh/commit/a0c082ffc5e0d0f4f53e3c595eff76c230c21676))
* **labels:** approve on an explicit order and record the words ([#15](https://github.com/rubensedev/hot-start-gh/issues/15), [#16](https://github.com/rubensedev/hot-start-gh/issues/16)) ([d873e35](https://github.com/rubensedev/hot-start-gh/commit/d873e35fbfe450cba979040130679de063049ff2))
* **labels:** approve on an explicit order, and record the words ([#15](https://github.com/rubensedev/hot-start-gh/issues/15)) ([55e3854](https://github.com/rubensedev/hot-start-gh/commit/55e3854862192928c57cc19fcb7ec94ef93cb746))
* **labels:** set status:done on close and restore triage on reopen ([#48](https://github.com/rubensedev/hot-start-gh/issues/48)) ([bf6f537](https://github.com/rubensedev/hot-start-gh/commit/bf6f5373f7a5504434c732bebc101682f326c1bf))
* **labels:** set status:done when an issue closes ([#48](https://github.com/rubensedev/hot-start-gh/issues/48)) ([fb86061](https://github.com/rubensedev/hot-start-gh/commit/fb860613cf581279c0697a8668cbf3307c2149ee))
* **labels:** state the label rule for new issues and report the ones that skip it ([#102](https://github.com/rubensedev/hot-start-gh/issues/102)) ([ef13cc5](https://github.com/rubensedev/hot-start-gh/commit/ef13cc5ce938e4084f6810e7e03b56c75ea9ab07))
* **labels:** stop auto-stamping priority and impact on intake ([#48](https://github.com/rubensedev/hot-start-gh/issues/48)) ([e48d4dc](https://github.com/rubensedev/hot-start-gh/commit/e48d4dc190b694876277fd93a60548e013ce35e4))
* **project:** add GitHub Autolink references setup ([#28](https://github.com/rubensedev/hot-start-gh/issues/28)) ([57a9f00](https://github.com/rubensedev/hot-start-gh/commit/57a9f00d1f637c1ca46578154b1f623f89198d7b))
* **project:** GitHub Autolink references + portable test runner ([#28](https://github.com/rubensedev/hot-start-gh/issues/28)) ([e0ae1b8](https://github.com/rubensedev/hot-start-gh/commit/e0ae1b84c95ca869ef2b6c4da2a705e914db7b5b))
* **project:** link PRs from closing keywords without default-branch merge ([#29](https://github.com/rubensedev/hot-start-gh/issues/29)) ([2225d42](https://github.com/rubensedev/hot-start-gh/commit/2225d426b8859b3b9f43f892fc181228f0f0a6cc))
* **project:** link PRs from closing keywords without default-branch merge ([#29](https://github.com/rubensedev/hot-start-gh/issues/29)) ([0ed60cf](https://github.com/rubensedev/hot-start-gh/commit/0ed60cf4a902d6fc197a34620bda327f4eb5aeca))
* **project:** make the triage board checkable and populatable ([#9](https://github.com/rubensedev/hot-start-gh/issues/9)) ([76ea387](https://github.com/rubensedev/hot-start-gh/commit/76ea387ba6bf65ae36345a991ecaec574a682c90))
* **project:** name the auto-add step and automate it when a token exists ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([0980758](https://github.com/rubensedev/hot-start-gh/commit/0980758b6f03889e83f743a8fd7486e23839feef))
* **project:** name the auto-add step and automate it when a token exists ([#19](https://github.com/rubensedev/hot-start-gh/issues/19)) ([a4da76d](https://github.com/rubensedev/hot-start-gh/commit/a4da76df987f7f5bc1b84a17260ce098f4931a90))
* **project:** the triage board can be checked and populated ([#9](https://github.com/rubensedev/hot-start-gh/issues/9)) ([495d6aa](https://github.com/rubensedev/hot-start-gh/commit/495d6aa5943b054f19ed96ac8fe52cf7c7babadb))
* **release:** publish to npm via Trusted Publisher OIDC ([aac966c](https://github.com/rubensedev/hot-start-gh/commit/aac966c097166e53332fc7c01f33c4ed6db97f2a))
* **release:** publish to npm via Trusted Publisher OIDC ([#72](https://github.com/rubensedev/hot-start-gh/issues/72)) ([aac966c](https://github.com/rubensedev/hot-start-gh/commit/aac966c097166e53332fc7c01f33c4ed6db97f2a))
* **release:** publish to npm via Trusted Publisher OIDC [no-issue] ([9dcac1e](https://github.com/rubensedev/hot-start-gh/commit/9dcac1e96e65b656f261651d8abb5148e711b750))
* **release:** sync production into integration after release ([309e89e](https://github.com/rubensedev/hot-start-gh/commit/309e89ef004a24e530b75f1717320c327b606e02))
* **release:** sync production into integration after release ([#64](https://github.com/rubensedev/hot-start-gh/issues/64)) ([309e89e](https://github.com/rubensedev/hot-start-gh/commit/309e89ef004a24e530b75f1717320c327b606e02))
* **release:** sync production into integration after release [no-issue] ([e59e84f](https://github.com/rubensedev/hot-start-gh/commit/e59e84f36836c970a7e3d75347e6d3df572a6a91))
* **setup:** add GitHub-layer setup doctor with aggregated --check ([#31](https://github.com/rubensedev/hot-start-gh/issues/31)) ([41bf164](https://github.com/rubensedev/hot-start-gh/commit/41bf1643f20588f0d2421dbc2630fa954adcd65e))
* **setup:** add GitHub-layer setup doctor with aggregated --check ([#31](https://github.com/rubensedev/hot-start-gh/issues/31)) ([d3c5d85](https://github.com/rubensedev/hot-start-gh/commit/d3c5d85470f41ab68149accb0602e8357fdc3b14))
* **tooling:** setup-project --check, issue label rule and report, opt-in e2e ([#83](https://github.com/rubensedev/hot-start-gh/issues/83), [#102](https://github.com/rubensedev/hot-start-gh/issues/102), [#89](https://github.com/rubensedev/hot-start-gh/issues/89)) ([0e789c3](https://github.com/rubensedev/hot-start-gh/commit/0e789c377f8cb5a8d1a034e3397f42f08161d740))
* **triage:** configurable priority and impact taxonomy with a choosable default ([#40](https://github.com/rubensedev/hot-start-gh/issues/40)) ([4d81bfd](https://github.com/rubensedev/hot-start-gh/commit/4d81bfd5a0f5c208e648d91d0afac793a2b1ed62))


### Fixes

* **agents:** remove remaining tasks/ history and empty template dir ([#45](https://github.com/rubensedev/hot-start-gh/issues/45)) ([f9e6129](https://github.com/rubensedev/hot-start-gh/commit/f9e61299dd3acff4c882b71c807501bfca974fe6))
* **agents:** stop shipping a tasks tracker that competes with ODD ([cefe22a](https://github.com/rubensedev/hot-start-gh/commit/cefe22a3e0650042dda49231bd702b3b1b920be7))
* **agents:** stop shipping a tasks tracker that competes with ODD ([#45](https://github.com/rubensedev/hot-start-gh/issues/45)) ([b280ffe](https://github.com/rubensedev/hot-start-gh/commit/b280ffe8a76b64a38c75e42f0748ff1e95eaf4fe))
* **branches:** pass gh api bodies with --input - and keep develop alive ([#78](https://github.com/rubensedev/hot-start-gh/issues/78), [#79](https://github.com/rubensedev/hot-start-gh/issues/79)) ([f0364fa](https://github.com/rubensedev/hot-start-gh/commit/f0364fa7cf9cee428fe9fa5ba7f04a434fc55035))
* **branches:** pass the JSON body to gh api with --input - ([#78](https://github.com/rubensedev/hot-start-gh/issues/78)) ([d2966b0](https://github.com/rubensedev/hot-start-gh/commit/d2966b0e6f6cb14529b5c59b9f35dec321afb5f1))
* **branches:** report a plan limit as a known limitation ([#82](https://github.com/rubensedev/hot-start-gh/issues/82)) ([7234253](https://github.com/rubensedev/hot-start-gh/commit/723425344d453e571f3e20a9119c4af6b749d21b))
* **branches:** report a plan limit as a known limitation, not a permission error ([#82](https://github.com/rubensedev/hot-start-gh/issues/82)) ([d678c22](https://github.com/rubensedev/hot-start-gh/commit/d678c22f1597925e1bdbd2d2095cac3a4914419f))
* **ci:** refuse a command the scaffold cannot honour, instead of a red pipeline ([#9](https://github.com/rubensedev/hot-start-gh/issues/9)) ([24abdb3](https://github.com/rubensedev/hot-start-gh/commit/24abdb3d2d3cb8dce1d4dd7bbbdb841c89ad0257))
* **ci:** refuse a command the scaffold cannot honour, instead of a red pipeline ([#9](https://github.com/rubensedev/hot-start-gh/issues/9)) ([fa8c1f5](https://github.com/rubensedev/hot-start-gh/commit/fa8c1f549238e2e0b9d890092ca944fddaa226f5))
* **cli,ci:** portable git init and single Node version source ([#33](https://github.com/rubensedev/hot-start-gh/issues/33), [#34](https://github.com/rubensedev/hot-start-gh/issues/34), [#35](https://github.com/rubensedev/hot-start-gh/issues/35)) ([b843fef](https://github.com/rubensedev/hot-start-gh/commit/b843fef16c5d1e82b582b4bba7f2ff652a64d846))
* **cli:** keep the confirm flag help readable and pin the true/false form ([#100](https://github.com/rubensedev/hot-start-gh/issues/100)) ([df1d294](https://github.com/rubensedev/hot-start-gh/commit/df1d294793c0af9469364a6af1a72b7f7ee14de6))
* **cli:** make git init portable and drop redundant next steps ([#34](https://github.com/rubensedev/hot-start-gh/issues/34)) ([5fcdf51](https://github.com/rubensedev/hot-start-gh/commit/5fcdf51b494d340ae1f0b464b1e642d18fdfcfa5))
* **cli:** reject unknown options and flags that belong to another command ([552373c](https://github.com/rubensedev/hot-start-gh/commit/552373cf560e6b240cfdbe9b678166b0e45fb631))
* **cli:** validate branch names, config errors and list answers ([#86](https://github.com/rubensedev/hot-start-gh/issues/86), [#93](https://github.com/rubensedev/hot-start-gh/issues/93), [#92](https://github.com/rubensedev/hot-start-gh/issues/92)) ([b697dc4](https://github.com/rubensedev/hot-start-gh/commit/b697dc48e3370cfc94a7fcde1abd5c501651a59a))
* **cli:** validate branch names, config errors and list answers ([#86](https://github.com/rubensedev/hot-start-gh/issues/86)) ([cac3131](https://github.com/rubensedev/hot-start-gh/commit/cac31313831053d9cebd4a5757dc3ca1966efb09))
* **configure:** compare files ignoring line endings in configure and upgrade ([#98](https://github.com/rubensedev/hot-start-gh/issues/98)) ([03a7670](https://github.com/rubensedev/hot-start-gh/commit/03a767059148ef7713617c49c6b7657b65617b0a))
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
* **manifest:** store each layer toggle once and migrate old manifests ([#87](https://github.com/rubensedev/hot-start-gh/issues/87)) ([eb59557](https://github.com/rubensedev/hot-start-gh/commit/eb59557ad42659876105dba6eb4bd26cbf491aa7))
* **manifest:** store each layer toggle once and migrate old manifests ([#87](https://github.com/rubensedev/hot-start-gh/issues/87)) ([00b12f2](https://github.com/rubensedev/hot-start-gh/commit/00b12f2a823a4d55b7955b052a330266d88c8815))
* **project:** make setup-project --check report issues missing from the board ([#83](https://github.com/rubensedev/hot-start-gh/issues/83)) ([36f92d6](https://github.com/rubensedev/hot-start-gh/commit/36f92d624e2f22f9f59bc8a838eab76a27357929))
* **project:** reconcile fields with labels and add the Triage board view ([#91](https://github.com/rubensedev/hot-start-gh/issues/91), [#103](https://github.com/rubensedev/hot-start-gh/issues/103)) ([#120](https://github.com/rubensedev/hot-start-gh/issues/120)) ([c5f03ca](https://github.com/rubensedev/hot-start-gh/commit/c5f03ca70a4713cfda2cfae9804a3184e1829bc2))
* **project:** restore publish.yml, removed by mistake in the [#83](https://github.com/rubensedev/hot-start-gh/issues/83) commit ([#83](https://github.com/rubensedev/hot-start-gh/issues/83)) ([5690d2b](https://github.com/rubensedev/hot-start-gh/commit/5690d2b233bac8cb36c8b40937b8f445f0806932))
* prune squash-merged local branches and drop the accessibility default label ([#84](https://github.com/rubensedev/hot-start-gh/issues/84), [#101](https://github.com/rubensedev/hot-start-gh/issues/101)) ([#119](https://github.com/rubensedev/hot-start-gh/issues/119)) ([7a99918](https://github.com/rubensedev/hot-start-gh/commit/7a99918aec2f8426771059e94c938617405065b4))
* **release:** keep develop alive across the release merge ([#79](https://github.com/rubensedev/hot-start-gh/issues/79)) ([1b67b0a](https://github.com/rubensedev/hot-start-gh/commit/1b67b0a38247c3c272b5c363aa5d284f4fa38141))
* **release:** keep tags as vX.Y.Z and document release-please ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([30be973](https://github.com/rubensedev/hot-start-gh/commit/30be9734be05c7f3f69b809a3d4730865f54b4ee))
* **release:** keep tags as vX.Y.Z and document release-please ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([46eee10](https://github.com/rubensedev/hot-start-gh/commit/46eee10d8b7ce71ca11e994db50dd6bc014b6c7d))
* **release:** let Actions open the release PR and start below 1.0.0 ([#80](https://github.com/rubensedev/hot-start-gh/issues/80), [#81](https://github.com/rubensedev/hot-start-gh/issues/81)) ([2b3a3f4](https://github.com/rubensedev/hot-start-gh/commit/2b3a3f49ee44e59f7dad5ad9f81f56759890498d))
* **release:** let GitHub Actions open the release pull request ([#80](https://github.com/rubensedev/hot-start-gh/issues/80)) ([1284451](https://github.com/rubensedev/hot-start-gh/commit/12844519c536b8115926642fd49a4f0499c9fe8e))
* **release:** open release pull requests with RELEASE_TOKEN so their checks run ([#88](https://github.com/rubensedev/hot-start-gh/issues/88)) ([#122](https://github.com/rubensedev/hot-start-gh/issues/122)) ([a63529a](https://github.com/rubensedev/hot-start-gh/commit/a63529a09aed5e22a4cec954a3a67404f6fc3767))
* **release:** pass --repo to gh in sync-integration ([4901558](https://github.com/rubensedev/hot-start-gh/commit/490155880bcfa99babcc189b951bb7d1865c56ec))
* **release:** pass --repo to gh in sync-integration ([#68](https://github.com/rubensedev/hot-start-gh/issues/68)) ([4901558](https://github.com/rubensedev/hot-start-gh/commit/490155880bcfa99babcc189b951bb7d1865c56ec))
* **release:** pass --repo to gh in sync-integration [no-issue] ([10b1436](https://github.com/rubensedev/hot-start-gh/commit/10b143617199b71a01b1d92364af88ac94cacbe9))
* **release:** pin the branch release-please releases ([#36](https://github.com/rubensedev/hot-start-gh/issues/36)) ([d1bd73e](https://github.com/rubensedev/hot-start-gh/commit/d1bd73ee50145ca472a301236c63a238265dfab9))
* **release:** pin the branch release-please releases, so the version can move ([#36](https://github.com/rubensedev/hot-start-gh/issues/36)) ([450e7be](https://github.com/rubensedev/hot-start-gh/commit/450e7be60b04155194f99c343f352ba8e88cd35a))
* **release:** pin the first release to 0.1.0 with initial-version ([#81](https://github.com/rubensedev/hot-start-gh/issues/81)) ([9461c4d](https://github.com/rubensedev/hot-start-gh/commit/9461c4dede5ed077cc889ceb0e5e53547f27f194))
* **release:** publish from release.yml and pin the first release to 0.1.0 ([#76](https://github.com/rubensedev/hot-start-gh/issues/76), [#81](https://github.com/rubensedev/hot-start-gh/issues/81)) ([9934ec3](https://github.com/rubensedev/hot-start-gh/commit/9934ec36007ce164fa0105d68d722632a24f74e7))
* **release:** publish to npm from release.yml, where a GITHUB_TOKEN release can trigger it ([#76](https://github.com/rubensedev/hot-start-gh/issues/76)) ([26f62c4](https://github.com/rubensedev/hot-start-gh/commit/26f62c487fa0cf4058d9775a734b9e7bdcf5ad28))
* **release:** recreate the integration branch only on a 404 ([#79](https://github.com/rubensedev/hot-start-gh/issues/79)) ([b461010](https://github.com/rubensedev/hot-start-gh/commit/b4610101e0293155451d1d80a4578bf55fc9ccc4))
* **release:** recreate the integration branch only on a 404 ([#79](https://github.com/rubensedev/hot-start-gh/issues/79)) ([a6d1045](https://github.com/rubensedev/hot-start-gh/commit/a6d104560e845ba96fe46804f5c8fb9bc603814d))
* **release:** remove the standalone publish.yml again with the layer change ([#76](https://github.com/rubensedev/hot-start-gh/issues/76)) ([096f21f](https://github.com/rubensedev/hot-start-gh/commit/096f21f102f3dfd7eb36c605445e5f490cb40aa0))
* **scaffold:** ship .gitattributes and compare files ignoring line endings ([#85](https://github.com/rubensedev/hot-start-gh/issues/85), [#98](https://github.com/rubensedev/hot-start-gh/issues/98)) ([9f7a289](https://github.com/rubensedev/hot-start-gh/commit/9f7a289d72e7e927e9797923a086f1568e9bee1a))
* **scaffold:** write a minimal package.json when a package manager is chosen ([#77](https://github.com/rubensedev/hot-start-gh/issues/77)) ([9fb940c](https://github.com/rubensedev/hot-start-gh/commit/9fb940ce650679600ea2d3a61a18f05462bf650b))
* **scaffold:** write a minimal package.json when a package manager is chosen ([#77](https://github.com/rubensedev/hot-start-gh/issues/77)) ([0be7e55](https://github.com/rubensedev/hot-start-gh/commit/0be7e559d33532d15dbc2298e093e5110cbef345))
* **test:** run the suite through a portable file discovery runner ([#28](https://github.com/rubensedev/hot-start-gh/issues/28)) ([56048ec](https://github.com/rubensedev/hot-start-gh/commit/56048eca6c051a2d3a5468e1db942e5ff328257c))
* **tools:** quote gh arguments so the setup scripts work on Windows ([#7](https://github.com/rubensedev/hot-start-gh/issues/7)) ([53fe799](https://github.com/rubensedev/hot-start-gh/commit/53fe799eacddc20109da97ee97574946c4d12cff))
* **upgrade:** record the version that produced an unchanged baseline ([c78f31e](https://github.com/rubensedev/hot-start-gh/commit/c78f31e0bcf2b24e5589f585661d109cc9c622cb))
* **upgrade:** refuse an older CLI and add --accept and --forget ([#94](https://github.com/rubensedev/hot-start-gh/issues/94), [#96](https://github.com/rubensedev/hot-start-gh/issues/96)) ([705b8e1](https://github.com/rubensedev/hot-start-gh/commit/705b8e155e3f4525cce396dad1339e60367a3e50))
* **upgrade:** refuse an older CLI and add --accept and --forget ([#94](https://github.com/rubensedev/hot-start-gh/issues/94)) ([1df9061](https://github.com/rubensedev/hot-start-gh/commit/1df906117dd045ef16c3100463df651ae19ce704))
* **upgrade:** repair baselines, honour the hash, and let records converge ([326e104](https://github.com/rubensedev/hot-start-gh/commit/326e10447f623f1eca1fdceb1a77fbc02ee61d52))
* Windows quoting for gh arguments and the PROJECT_TOKEN scopes ([#123](https://github.com/rubensedev/hot-start-gh/issues/123), [#125](https://github.com/rubensedev/hot-start-gh/issues/125)) ([#127](https://github.com/rubensedev/hot-start-gh/issues/127)) ([ebba685](https://github.com/rubensedev/hot-start-gh/commit/ebba685256ef69e9599938a23f77c007922e93ff))


### Refactoring

* rename the package and everything it generates to deving-base ([e4c92cb](https://github.com/rubensedev/hot-start-gh/commit/e4c92cb9385ca6218eab5d4373c9c216338a8fb3))
* rename the project to cold-start ([d734f6e](https://github.com/rubensedev/hot-start-gh/commit/d734f6ed53b3a89bf379814f7ac7162df015fe86))
* rename the project to hot-start-gh ([78c8554](https://github.com/rubensedev/hot-start-gh/commit/78c85543a75e57b2487f5ba1abb163a40ad24c61))
* **tools:** make gh tools testable with an injected seam ([#37](https://github.com/rubensedev/hot-start-gh/issues/37)) ([edfb066](https://github.com/rubensedev/hot-start-gh/commit/edfb066fcb0f3a638e6b57a77c95a4d7417ee779))
* **tools:** testable gh tools, runbook, configurable triage taxonomy ([#37](https://github.com/rubensedev/hot-start-gh/issues/37), [#30](https://github.com/rubensedev/hot-start-gh/issues/30), [#40](https://github.com/rubensedev/hot-start-gh/issues/40)) ([c4d16c6](https://github.com/rubensedev/hot-start-gh/commit/c4d16c6c0ba80a0fa8eb1af316eb859bf3715a17))


### Documentation

* **branches:** explain what happens when gh and the hook both delete the branch ([6a8d0f6](https://github.com/rubensedev/hot-start-gh/commit/6a8d0f67f5d7ba8067b9b119155c8cba082d12b8))
* **branches:** say that repository admins can bypass the protection ([#117](https://github.com/rubensedev/hot-start-gh/issues/117)) ([#118](https://github.com/rubensedev/hot-start-gh/issues/118)) ([f3d2357](https://github.com/rubensedev/hot-start-gh/commit/f3d23573cb9b3d2fab36d61abd1bc4a6e872e07f))
* **branches:** the hook and gh pr --delete-branch cannot both delete the branch ([d1b62ab](https://github.com/rubensedev/hot-start-gh/commit/d1b62ab4b1b9f7feaa3ab6ba360b879fb2ee3165))
* make the README describe what the upgrade actually does ([15a8d48](https://github.com/rubensedev/hot-start-gh/commit/15a8d48d1aa76ee7e15de53f595584be4839936e))
* **odd:** add the lote 5 task document ([#102](https://github.com/rubensedev/hot-start-gh/issues/102)) ([7ebd70f](https://github.com/rubensedev/hot-start-gh/commit/7ebd70ff9195e6b9fcefb96c90536d2028f57d92))
* **odd:** add the lote 6 task document ([#87](https://github.com/rubensedev/hot-start-gh/issues/87)) ([5f91afc](https://github.com/rubensedev/hot-start-gh/commit/5f91afc4b0172f78434326e3079a84cd88475692))
* **odd:** bring the line-endings task document up to date ([#98](https://github.com/rubensedev/hot-start-gh/issues/98)) ([b8a954d](https://github.com/rubensedev/hot-start-gh/commit/b8a954d9b3394e52fc24e1a0ee1810c129ac9626))
* **odd:** mark [#29](https://github.com/rubensedev/hot-start-gh/issues/29) tasks done with PR evidence ([#29](https://github.com/rubensedev/hot-start-gh/issues/29)) ([10c4373](https://github.com/rubensedev/hot-start-gh/commit/10c437355e57d0b70af6c5f8e26ccdb4e031d4a8))
* **odd:** mark PR [#46](https://github.com/rubensedev/hot-start-gh/issues/46) as opened for agents ODD fix ([#45](https://github.com/rubensedev/hot-start-gh/issues/45)) ([6299631](https://github.com/rubensedev/hot-start-gh/commit/62996315cdfd66a8ae50866c295dab04d54d592e))
* **odd:** record commit evidence for agents ODD alignment ([#45](https://github.com/rubensedev/hot-start-gh/issues/45)) ([7cc3a8d](https://github.com/rubensedev/hot-start-gh/commit/7cc3a8d291619d1106795674c342549b29b43564))
* **odd:** record the exploration and the design for lote 6 ([#87](https://github.com/rubensedev/hot-start-gh/issues/87)) ([1deb2fa](https://github.com/rubensedev/hot-start-gh/commit/1deb2fa7ea4711f46a71c47eb4e396ef881a402b))
* **odd:** record the exploration and the group A design for lote 4 ([#94](https://github.com/rubensedev/hot-start-gh/issues/94)) ([b714946](https://github.com/rubensedev/hot-start-gh/commit/b714946c1605277e92478edd01c4f03c25163899))
* **odd:** record the group B design for lote 4 ([#95](https://github.com/rubensedev/hot-start-gh/issues/95)) ([9df04f3](https://github.com/rubensedev/hot-start-gh/commit/9df04f3c90243e9cece5bbef3198daf14a6cbf19))
* **odd:** record the lote 5 results and the real e2e runs ([#89](https://github.com/rubensedev/hot-start-gh/issues/89)) ([dd3df1c](https://github.com/rubensedev/hot-start-gh/commit/dd3df1ca6228db6b9536b8cc0e9434842d6ac475))
* **odd:** record the lote 6 results and the three stacked PRs ([#100](https://github.com/rubensedev/hot-start-gh/issues/100)) ([8a6094c](https://github.com/rubensedev/hot-start-gh/commit/8a6094c0aeb7f913c0b4344b1c5065fbfcd2896e))
* **project:** add an agent-facing runbook for the manual GitHub setup ([#30](https://github.com/rubensedev/hot-start-gh/issues/30)) ([e052ea5](https://github.com/rubensedev/hot-start-gh/commit/e052ea54aa2a64391089c30ea525499aec2a258d))
* **project:** say which branch convention pays for the linked pull request column ([#23](https://github.com/rubensedev/hot-start-gh/issues/23)) ([b9f6cca](https://github.com/rubensedev/hot-start-gh/commit/b9f6ccabe831caf4ac58af05797adde8e176ad18))
* **project:** say which branch convention pays for the linked pull request column ([#23](https://github.com/rubensedev/hot-start-gh/issues/23)) ([fc55aba](https://github.com/rubensedev/hot-start-gh/commit/fc55abad94d85327c4b94566600382dd42a56489))
* **readme:** remove the npm name notice [no-issue] ([#121](https://github.com/rubensedev/hot-start-gh/issues/121)) ([966fd17](https://github.com/rubensedev/hot-start-gh/commit/966fd1706fb3352ce9617413b164d6ad14994fbd))
* record the delivery evidence and the two decisions that changed ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([fa4d2e6](https://github.com/rubensedev/hot-start-gh/commit/fa4d2e6456117d4987899988a94426bdbdb849b9))
* **tasks:** record PR [#44](https://github.com/rubensedev/hot-start-gh/issues/44) CI success in the agent handoff ([#28](https://github.com/rubensedev/hot-start-gh/issues/28)) ([864de60](https://github.com/rubensedev/hot-start-gh/commit/864de601f58f67fbc5e50c871d89c03f8bbda533))
* **tasks:** record the delivery review of [#1](https://github.com/rubensedev/hot-start-gh/issues/1) and the finding behind [#9](https://github.com/rubensedev/hot-start-gh/issues/9) ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([a162be3](https://github.com/rubensedev/hot-start-gh/commit/a162be35ca75d85deaa51be5fb5d65667baf0d6a))


### Chores

* **ci:** pin Node from one source and always set it up ([#33](https://github.com/rubensedev/hot-start-gh/issues/33)) ([766a314](https://github.com/rubensedev/hot-start-gh/commit/766a314dba88516d34c0cfb11f2ebeca76b55723))
* cut release from develop (post-release sync) ([8a95dc4](https://github.com/rubensedev/hot-start-gh/commit/8a95dc42a706245040fc8d7d1e120136a97709b7))
* cut release from develop (post-release sync) ([#65](https://github.com/rubensedev/hot-start-gh/issues/65)) ([8a95dc4](https://github.com/rubensedev/hot-start-gh/commit/8a95dc42a706245040fc8d7d1e120136a97709b7))
* **dogfood:** regenerate the repository from its own generator [no-issue] ([c6ae1f0](https://github.com/rubensedev/hot-start-gh/commit/c6ae1f022ea57c93f8d8fe316da3e4ebe1c374bf))
* let the package generate its own base ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([a2cc2b4](https://github.com/rubensedev/hot-start-gh/commit/a2cc2b4706041e8d34251e9a47d013847f9864d2))
* **main:** release 0.3.0 ([b222695](https://github.com/rubensedev/hot-start-gh/commit/b222695c97074959f14f5fbd536f8c3caee4b812))
* **main:** release 0.3.1 ([9e21d7f](https://github.com/rubensedev/hot-start-gh/commit/9e21d7f48b26f312f6242729ed58aadbb2757c08))
* **main:** release 0.3.1 ([6f6076c](https://github.com/rubensedev/hot-start-gh/commit/6f6076c37db73b9e300116e9463cf1cb02141480))
* **main:** release 0.4.0 ([e9f50b5](https://github.com/rubensedev/hot-start-gh/commit/e9f50b59c82e987f518f7295d8ace6cb5b02d8e5))
* **main:** release 0.4.0 ([973c892](https://github.com/rubensedev/hot-start-gh/commit/973c892c314c7c1629f8de69889152421fa0a11d))
* **main:** release 0.4.1 ([28d1084](https://github.com/rubensedev/hot-start-gh/commit/28d10843fcd054329362667bb1c82ffb1f959caa))
* **main:** release 0.4.1 ([2867038](https://github.com/rubensedev/hot-start-gh/commit/28670382f2eda2ede813a09e31c2134eba38ca87))
* **main:** release 0.4.1 ([#70](https://github.com/rubensedev/hot-start-gh/issues/70)) ([28d1084](https://github.com/rubensedev/hot-start-gh/commit/28d10843fcd054329362667bb1c82ffb1f959caa))
* **main:** release 0.5.0 ([21b92a8](https://github.com/rubensedev/hot-start-gh/commit/21b92a86be588dcab2a5fe124bb78083607a69df))
* **main:** release 0.5.0 ([4fc5418](https://github.com/rubensedev/hot-start-gh/commit/4fc5418f2571fe711c87a55a4ddc1a9fc7ffe4c2))
* **main:** release 0.5.0 ([#74](https://github.com/rubensedev/hot-start-gh/issues/74)) ([21b92a8](https://github.com/rubensedev/hot-start-gh/commit/21b92a86be588dcab2a5fe124bb78083607a69df))
* **main:** release 0.6.0 ([8bc9121](https://github.com/rubensedev/hot-start-gh/commit/8bc912199de7647a813df29813b96c77ea3bad6f))
* **main:** release 0.6.0 ([653d2ea](https://github.com/rubensedev/hot-start-gh/commit/653d2ead11ec63bd94c79b0edf00a73358f64af9))
* **main:** release hot-start-gh 0.3.0 ([40a5ac2](https://github.com/rubensedev/hot-start-gh/commit/40a5ac2be9127127a4e2069f65900f031b3aba27))
* merge develop into fix/78-gh-api-input ([b542568](https://github.com/rubensedev/hot-start-gh/commit/b5425683f50a2e3baf529bc373f787f9729e82c5))
* merge develop into fix/79-sync-only-on-404 ([#79](https://github.com/rubensedev/hot-start-gh/issues/79)) ([9c23ee3](https://github.com/rubensedev/hot-start-gh/commit/9c23ee3c78ca020a7ef15f0564d0afec62d5ac54))
* merge develop into fix/82-plan-limit-message ([#82](https://github.com/rubensedev/hot-start-gh/issues/82)) ([10df935](https://github.com/rubensedev/hot-start-gh/commit/10df935201e12e012f41abf2b0d9215e28a55b36))
* merge fix/83-102-89-tools into fix/102-83-89-76-process ([#76](https://github.com/rubensedev/hot-start-gh/issues/76)) ([cd4891e](https://github.com/rubensedev/hot-start-gh/commit/cd4891e296b2cbca6a00f834eca1a998e7560468))
* promote npm Trusted Publisher publish to main ([991943a](https://github.com/rubensedev/hot-start-gh/commit/991943ace003bee980c8389d018646618a89df75))
* promote npm Trusted Publisher publish to main ([#73](https://github.com/rubensedev/hot-start-gh/issues/73)) ([991943a](https://github.com/rubensedev/hot-start-gh/commit/991943ace003bee980c8389d018646618a89df75))
* promote sync-integration --repo fix to main ([b419e23](https://github.com/rubensedev/hot-start-gh/commit/b419e239485dd65d7bfb0fcc917905eec0606fb7))
* promote sync-integration --repo fix to main ([#69](https://github.com/rubensedev/hot-start-gh/issues/69)) ([b419e23](https://github.com/rubensedev/hot-start-gh/commit/b419e239485dd65d7bfb0fcc917905eec0606fb7))
* release train [no-issue] ([fc35e0b](https://github.com/rubensedev/hot-start-gh/commit/fc35e0bc6f79e2d92e52c3034f869cadce92c543))
* **release:** bootstrap main from develop for first release ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([a30bc31](https://github.com/rubensedev/hot-start-gh/commit/a30bc319861970ad5deb806026bc16e673da7774))
* **release:** bootstrap main from develop for first release ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([829b96c](https://github.com/rubensedev/hot-start-gh/commit/829b96c9fa853fc346ae0a74eb7c8edac2bfaf26))
* **release:** promote v-tag fix to main ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([e9ff8bd](https://github.com/rubensedev/hot-start-gh/commit/e9ff8bd520e0024ef4f0357c8bc6377e879fd5aa))
* remove tasks/ copy of the agent handoff report [no-issue] ([fb0250e](https://github.com/rubensedev/hot-start-gh/commit/fb0250ea41baa76481db4b7baf08634776ecfc51))
* remove temporary agent handoff report [no-issue] ([0336772](https://github.com/rubensedev/hot-start-gh/commit/0336772f07cf93952bdd10c8fbb017ef54598943))
* **setup:** resolve develop conflicts for setup doctor ([#31](https://github.com/rubensedev/hot-start-gh/issues/31)) ([ddc743d](https://github.com/rubensedev/hot-start-gh/commit/ddc743ddef8c30c9ae71b89c2996fe6537c32568))
* sync main into develop after 0.3.1 ([4a6b5f1](https://github.com/rubensedev/hot-start-gh/commit/4a6b5f1da75cf857c641ddfe2b764940278ef528))
* sync main into develop after 0.3.1 ([#63](https://github.com/rubensedev/hot-start-gh/issues/63)) ([4a6b5f1](https://github.com/rubensedev/hot-start-gh/commit/4a6b5f1da75cf857c641ddfe2b764940278ef528))
* sync main into develop after 0.3.1 [no-issue] ([10bd040](https://github.com/rubensedev/hot-start-gh/commit/10bd040ddbb864a0cee72e054bb9d50dfb882f6f))
* sync main into develop after v0.4.0 ([a4fa013](https://github.com/rubensedev/hot-start-gh/commit/a4fa013104bdbcb09c4bc4f482f0f624595d452a))
* sync main into develop after v0.4.0 ([#67](https://github.com/rubensedev/hot-start-gh/issues/67)) ([a4fa013](https://github.com/rubensedev/hot-start-gh/commit/a4fa013104bdbcb09c4bc4f482f0f624595d452a))
* sync main into develop after v0.4.1 ([c354ad3](https://github.com/rubensedev/hot-start-gh/commit/c354ad3054035f1300c1e181d0acdeda1dbad1b5))
* sync main into develop after v0.4.1 ([#71](https://github.com/rubensedev/hot-start-gh/issues/71)) ([c354ad3](https://github.com/rubensedev/hot-start-gh/commit/c354ad3054035f1300c1e181d0acdeda1dbad1b5))
* sync main into develop after v0.5.0 ([7dbd393](https://github.com/rubensedev/hot-start-gh/commit/7dbd3931a39e3d1b72e7d52d44135434b4abe184))


### Continuous integration

* drop the hand-written workflow that duplicated the generated one ([8f275d8](https://github.com/rubensedev/hot-start-gh/commit/8f275d892067dfca5956e381aa805b9dddf43e22))

## [0.6.0](https://github.com/rubensedev/hot-start-gh/compare/v0.5.0...v0.6.0) (2026-12-08)


### Features

* **cli:** one JSON document on stdout and generate the help from the question table ([#100](https://github.com/rubensedev/hot-start-gh/issues/100)) ([3a7a1c1](https://github.com/rubensedev/hot-start-gh/commit/3a7a1c12cc7bb2ead647a63ab233dc71cc92461e))
* **cli:** one JSON document on stdout and generated help ([#100](https://github.com/rubensedev/hot-start-gh/issues/100)) ([a868583](https://github.com/rubensedev/hot-start-gh/commit/a868583efb7098ed0a8ba621181ef6227742ff91))
* **cli:** re-ask any invalid answer on the spot and stop asking the test, lint and build commands ([#126](https://github.com/rubensedev/hot-start-gh/issues/126)) ([#128](https://github.com/rubensedev/hot-start-gh/issues/128)) ([3780b8a](https://github.com/rubensedev/hot-start-gh/commit/3780b8a091b770e750f2207da4fd86d791f09b44))
* **configure:** detect scripts, preview with --print and keep docs.yml coherent ([#95](https://github.com/rubensedev/hot-start-gh/issues/95), [#97](https://github.com/rubensedev/hot-start-gh/issues/97), [#99](https://github.com/rubensedev/hot-start-gh/issues/99)) ([1830355](https://github.com/rubensedev/hot-start-gh/commit/183035533395171214ee91088494eb2965b4176c))
* **configure:** detect scripts, preview with --print and keep the docs workflow coherent ([#95](https://github.com/rubensedev/hot-start-gh/issues/95)) ([5d7f24e](https://github.com/rubensedev/hot-start-gh/commit/5d7f24ec5e9ff6cbf2ed9498396998a395f84aa9))
* **docs:** ship a .gitattributes that keeps text and hooks on LF ([#85](https://github.com/rubensedev/hot-start-gh/issues/85)) ([e149df5](https://github.com/rubensedev/hot-start-gh/commit/e149df52eae810353368e5049adeeacbe42145d2))
* **labels:** state the label rule for new issues and report the ones that skip it ([#102](https://github.com/rubensedev/hot-start-gh/issues/102)) ([ef13cc5](https://github.com/rubensedev/hot-start-gh/commit/ef13cc5ce938e4084f6810e7e03b56c75ea9ab07))
* **tooling:** setup-project --check, issue label rule and report, opt-in e2e ([#83](https://github.com/rubensedev/hot-start-gh/issues/83), [#102](https://github.com/rubensedev/hot-start-gh/issues/102), [#89](https://github.com/rubensedev/hot-start-gh/issues/89)) ([0e789c3](https://github.com/rubensedev/hot-start-gh/commit/0e789c377f8cb5a8d1a034e3397f42f08161d740))


### Fixes

* **branches:** pass gh api bodies with --input - and keep develop alive ([#78](https://github.com/rubensedev/hot-start-gh/issues/78), [#79](https://github.com/rubensedev/hot-start-gh/issues/79)) ([f0364fa](https://github.com/rubensedev/hot-start-gh/commit/f0364fa7cf9cee428fe9fa5ba7f04a434fc55035))
* **branches:** pass the JSON body to gh api with --input - ([#78](https://github.com/rubensedev/hot-start-gh/issues/78)) ([d2966b0](https://github.com/rubensedev/hot-start-gh/commit/d2966b0e6f6cb14529b5c59b9f35dec321afb5f1))
* **branches:** report a plan limit as a known limitation ([#82](https://github.com/rubensedev/hot-start-gh/issues/82)) ([7234253](https://github.com/rubensedev/hot-start-gh/commit/723425344d453e571f3e20a9119c4af6b749d21b))
* **branches:** report a plan limit as a known limitation, not a permission error ([#82](https://github.com/rubensedev/hot-start-gh/issues/82)) ([d678c22](https://github.com/rubensedev/hot-start-gh/commit/d678c22f1597925e1bdbd2d2095cac3a4914419f))
* **cli:** keep the confirm flag help readable and pin the true/false form ([#100](https://github.com/rubensedev/hot-start-gh/issues/100)) ([df1d294](https://github.com/rubensedev/hot-start-gh/commit/df1d294793c0af9469364a6af1a72b7f7ee14de6))
* **cli:** validate branch names, config errors and list answers ([#86](https://github.com/rubensedev/hot-start-gh/issues/86), [#93](https://github.com/rubensedev/hot-start-gh/issues/93), [#92](https://github.com/rubensedev/hot-start-gh/issues/92)) ([b697dc4](https://github.com/rubensedev/hot-start-gh/commit/b697dc48e3370cfc94a7fcde1abd5c501651a59a))
* **cli:** validate branch names, config errors and list answers ([#86](https://github.com/rubensedev/hot-start-gh/issues/86)) ([cac3131](https://github.com/rubensedev/hot-start-gh/commit/cac31313831053d9cebd4a5757dc3ca1966efb09))
* **configure:** compare files ignoring line endings in configure and upgrade ([#98](https://github.com/rubensedev/hot-start-gh/issues/98)) ([03a7670](https://github.com/rubensedev/hot-start-gh/commit/03a767059148ef7713617c49c6b7657b65617b0a))
* **manifest:** store each layer toggle once and migrate old manifests ([#87](https://github.com/rubensedev/hot-start-gh/issues/87)) ([eb59557](https://github.com/rubensedev/hot-start-gh/commit/eb59557ad42659876105dba6eb4bd26cbf491aa7))
* **manifest:** store each layer toggle once and migrate old manifests ([#87](https://github.com/rubensedev/hot-start-gh/issues/87)) ([00b12f2](https://github.com/rubensedev/hot-start-gh/commit/00b12f2a823a4d55b7955b052a330266d88c8815))
* **project:** make setup-project --check report issues missing from the board ([#83](https://github.com/rubensedev/hot-start-gh/issues/83)) ([36f92d6](https://github.com/rubensedev/hot-start-gh/commit/36f92d624e2f22f9f59bc8a838eab76a27357929))
* **project:** reconcile fields with labels and add the Triage board view ([#91](https://github.com/rubensedev/hot-start-gh/issues/91), [#103](https://github.com/rubensedev/hot-start-gh/issues/103)) ([#120](https://github.com/rubensedev/hot-start-gh/issues/120)) ([c5f03ca](https://github.com/rubensedev/hot-start-gh/commit/c5f03ca70a4713cfda2cfae9804a3184e1829bc2))
* **project:** restore publish.yml, removed by mistake in the [#83](https://github.com/rubensedev/hot-start-gh/issues/83) commit ([#83](https://github.com/rubensedev/hot-start-gh/issues/83)) ([5690d2b](https://github.com/rubensedev/hot-start-gh/commit/5690d2b233bac8cb36c8b40937b8f445f0806932))
* prune squash-merged local branches and drop the accessibility default label ([#84](https://github.com/rubensedev/hot-start-gh/issues/84), [#101](https://github.com/rubensedev/hot-start-gh/issues/101)) ([#119](https://github.com/rubensedev/hot-start-gh/issues/119)) ([7a99918](https://github.com/rubensedev/hot-start-gh/commit/7a99918aec2f8426771059e94c938617405065b4))
* **release:** keep develop alive across the release merge ([#79](https://github.com/rubensedev/hot-start-gh/issues/79)) ([1b67b0a](https://github.com/rubensedev/hot-start-gh/commit/1b67b0a38247c3c272b5c363aa5d284f4fa38141))
* **release:** let Actions open the release PR and start below 1.0.0 ([#80](https://github.com/rubensedev/hot-start-gh/issues/80), [#81](https://github.com/rubensedev/hot-start-gh/issues/81)) ([2b3a3f4](https://github.com/rubensedev/hot-start-gh/commit/2b3a3f49ee44e59f7dad5ad9f81f56759890498d))
* **release:** let GitHub Actions open the release pull request ([#80](https://github.com/rubensedev/hot-start-gh/issues/80)) ([1284451](https://github.com/rubensedev/hot-start-gh/commit/12844519c536b8115926642fd49a4f0499c9fe8e))
* **release:** open release pull requests with RELEASE_TOKEN so their checks run ([#88](https://github.com/rubensedev/hot-start-gh/issues/88)) ([#122](https://github.com/rubensedev/hot-start-gh/issues/122)) ([a63529a](https://github.com/rubensedev/hot-start-gh/commit/a63529a09aed5e22a4cec954a3a67404f6fc3767))
* **release:** pin the first release to 0.1.0 with initial-version ([#81](https://github.com/rubensedev/hot-start-gh/issues/81)) ([9461c4d](https://github.com/rubensedev/hot-start-gh/commit/9461c4dede5ed077cc889ceb0e5e53547f27f194))
* **release:** publish from release.yml and pin the first release to 0.1.0 ([#76](https://github.com/rubensedev/hot-start-gh/issues/76), [#81](https://github.com/rubensedev/hot-start-gh/issues/81)) ([9934ec3](https://github.com/rubensedev/hot-start-gh/commit/9934ec36007ce164fa0105d68d722632a24f74e7))
* **release:** publish to npm from release.yml, where a GITHUB_TOKEN release can trigger it ([#76](https://github.com/rubensedev/hot-start-gh/issues/76)) ([26f62c4](https://github.com/rubensedev/hot-start-gh/commit/26f62c487fa0cf4058d9775a734b9e7bdcf5ad28))
* **release:** recreate the integration branch only on a 404 ([#79](https://github.com/rubensedev/hot-start-gh/issues/79)) ([b461010](https://github.com/rubensedev/hot-start-gh/commit/b4610101e0293155451d1d80a4578bf55fc9ccc4))
* **release:** recreate the integration branch only on a 404 ([#79](https://github.com/rubensedev/hot-start-gh/issues/79)) ([a6d1045](https://github.com/rubensedev/hot-start-gh/commit/a6d104560e845ba96fe46804f5c8fb9bc603814d))
* **release:** remove the standalone publish.yml again with the layer change ([#76](https://github.com/rubensedev/hot-start-gh/issues/76)) ([096f21f](https://github.com/rubensedev/hot-start-gh/commit/096f21f102f3dfd7eb36c605445e5f490cb40aa0))
* **scaffold:** ship .gitattributes and compare files ignoring line endings ([#85](https://github.com/rubensedev/hot-start-gh/issues/85), [#98](https://github.com/rubensedev/hot-start-gh/issues/98)) ([9f7a289](https://github.com/rubensedev/hot-start-gh/commit/9f7a289d72e7e927e9797923a086f1568e9bee1a))
* **scaffold:** write a minimal package.json when a package manager is chosen ([#77](https://github.com/rubensedev/hot-start-gh/issues/77)) ([9fb940c](https://github.com/rubensedev/hot-start-gh/commit/9fb940ce650679600ea2d3a61a18f05462bf650b))
* **scaffold:** write a minimal package.json when a package manager is chosen ([#77](https://github.com/rubensedev/hot-start-gh/issues/77)) ([0be7e55](https://github.com/rubensedev/hot-start-gh/commit/0be7e559d33532d15dbc2298e093e5110cbef345))
* **upgrade:** refuse an older CLI and add --accept and --forget ([#94](https://github.com/rubensedev/hot-start-gh/issues/94), [#96](https://github.com/rubensedev/hot-start-gh/issues/96)) ([705b8e1](https://github.com/rubensedev/hot-start-gh/commit/705b8e155e3f4525cce396dad1339e60367a3e50))
* **upgrade:** refuse an older CLI and add --accept and --forget ([#94](https://github.com/rubensedev/hot-start-gh/issues/94)) ([1df9061](https://github.com/rubensedev/hot-start-gh/commit/1df906117dd045ef16c3100463df651ae19ce704))
* Windows quoting for gh arguments and the PROJECT_TOKEN scopes ([#123](https://github.com/rubensedev/hot-start-gh/issues/123), [#125](https://github.com/rubensedev/hot-start-gh/issues/125)) ([#127](https://github.com/rubensedev/hot-start-gh/issues/127)) ([ebba685](https://github.com/rubensedev/hot-start-gh/commit/ebba685256ef69e9599938a23f77c007922e93ff))


### Documentation

* **branches:** say that repository admins can bypass the protection ([#117](https://github.com/rubensedev/hot-start-gh/issues/117)) ([#118](https://github.com/rubensedev/hot-start-gh/issues/118)) ([f3d2357](https://github.com/rubensedev/hot-start-gh/commit/f3d23573cb9b3d2fab36d61abd1bc4a6e872e07f))
* **odd:** add the lote 5 task document ([#102](https://github.com/rubensedev/hot-start-gh/issues/102)) ([7ebd70f](https://github.com/rubensedev/hot-start-gh/commit/7ebd70ff9195e6b9fcefb96c90536d2028f57d92))
* **odd:** add the lote 6 task document ([#87](https://github.com/rubensedev/hot-start-gh/issues/87)) ([5f91afc](https://github.com/rubensedev/hot-start-gh/commit/5f91afc4b0172f78434326e3079a84cd88475692))
* **odd:** bring the line-endings task document up to date ([#98](https://github.com/rubensedev/hot-start-gh/issues/98)) ([b8a954d](https://github.com/rubensedev/hot-start-gh/commit/b8a954d9b3394e52fc24e1a0ee1810c129ac9626))
* **odd:** record the exploration and the design for lote 6 ([#87](https://github.com/rubensedev/hot-start-gh/issues/87)) ([1deb2fa](https://github.com/rubensedev/hot-start-gh/commit/1deb2fa7ea4711f46a71c47eb4e396ef881a402b))
* **odd:** record the exploration and the group A design for lote 4 ([#94](https://github.com/rubensedev/hot-start-gh/issues/94)) ([b714946](https://github.com/rubensedev/hot-start-gh/commit/b714946c1605277e92478edd01c4f03c25163899))
* **odd:** record the group B design for lote 4 ([#95](https://github.com/rubensedev/hot-start-gh/issues/95)) ([9df04f3](https://github.com/rubensedev/hot-start-gh/commit/9df04f3c90243e9cece5bbef3198daf14a6cbf19))
* **odd:** record the lote 5 results and the real e2e runs ([#89](https://github.com/rubensedev/hot-start-gh/issues/89)) ([dd3df1c](https://github.com/rubensedev/hot-start-gh/commit/dd3df1ca6228db6b9536b8cc0e9434842d6ac475))
* **odd:** record the lote 6 results and the three stacked PRs ([#100](https://github.com/rubensedev/hot-start-gh/issues/100)) ([8a6094c](https://github.com/rubensedev/hot-start-gh/commit/8a6094c0aeb7f913c0b4344b1c5065fbfcd2896e))
* **readme:** remove the npm name notice [no-issue] ([#121](https://github.com/rubensedev/hot-start-gh/issues/121)) ([966fd17](https://github.com/rubensedev/hot-start-gh/commit/966fd1706fb3352ce9617413b164d6ad14994fbd))


### Chores

* **dogfood:** regenerate the repository from its own generator [no-issue] ([c6ae1f0](https://github.com/rubensedev/hot-start-gh/commit/c6ae1f022ea57c93f8d8fe316da3e4ebe1c374bf))
* merge develop into fix/78-gh-api-input ([b542568](https://github.com/rubensedev/hot-start-gh/commit/b5425683f50a2e3baf529bc373f787f9729e82c5))
* merge develop into fix/79-sync-only-on-404 ([#79](https://github.com/rubensedev/hot-start-gh/issues/79)) ([9c23ee3](https://github.com/rubensedev/hot-start-gh/commit/9c23ee3c78ca020a7ef15f0564d0afec62d5ac54))
* merge develop into fix/82-plan-limit-message ([#82](https://github.com/rubensedev/hot-start-gh/issues/82)) ([10df935](https://github.com/rubensedev/hot-start-gh/commit/10df935201e12e012f41abf2b0d9215e28a55b36))
* merge fix/83-102-89-tools into fix/102-83-89-76-process ([#76](https://github.com/rubensedev/hot-start-gh/issues/76)) ([cd4891e](https://github.com/rubensedev/hot-start-gh/commit/cd4891e296b2cbca6a00f834eca1a998e7560468))
* release train [no-issue] ([fc35e0b](https://github.com/rubensedev/hot-start-gh/commit/fc35e0bc6f79e2d92e52c3034f869cadce92c543))
* sync main into develop after v0.5.0 ([7dbd393](https://github.com/rubensedev/hot-start-gh/commit/7dbd3931a39e3d1b72e7d52d44135434b4abe184))

## [0.5.0](https://github.com/rubensedev/hot-start-gh/compare/v0.4.1...v0.5.0) (2026-12-07)


### Features

* **release:** publish to npm via Trusted Publisher OIDC ([aac966c](https://github.com/rubensedev/hot-start-gh/commit/aac966c097166e53332fc7c01f33c4ed6db97f2a))
* **release:** publish to npm via Trusted Publisher OIDC ([#72](https://github.com/rubensedev/hot-start-gh/issues/72)) ([aac966c](https://github.com/rubensedev/hot-start-gh/commit/aac966c097166e53332fc7c01f33c4ed6db97f2a))
* **release:** publish to npm via Trusted Publisher OIDC [no-issue] ([9dcac1e](https://github.com/rubensedev/hot-start-gh/commit/9dcac1e96e65b656f261651d8abb5148e711b750))


### Chores

* promote npm Trusted Publisher publish to main ([991943a](https://github.com/rubensedev/hot-start-gh/commit/991943ace003bee980c8389d018646618a89df75))
* promote npm Trusted Publisher publish to main ([#73](https://github.com/rubensedev/hot-start-gh/issues/73)) ([991943a](https://github.com/rubensedev/hot-start-gh/commit/991943ace003bee980c8389d018646618a89df75))
* sync main into develop after v0.4.1 ([c354ad3](https://github.com/rubensedev/hot-start-gh/commit/c354ad3054035f1300c1e181d0acdeda1dbad1b5))
* sync main into develop after v0.4.1 ([#71](https://github.com/rubensedev/hot-start-gh/issues/71)) ([c354ad3](https://github.com/rubensedev/hot-start-gh/commit/c354ad3054035f1300c1e181d0acdeda1dbad1b5))

## [0.4.1](https://github.com/rubensedev/hot-start-gh/compare/v0.4.0...v0.4.1) (2026-12-07)


### Fixes

* **release:** pass --repo to gh in sync-integration ([4901558](https://github.com/rubensedev/hot-start-gh/commit/490155880bcfa99babcc189b951bb7d1865c56ec))
* **release:** pass --repo to gh in sync-integration ([#68](https://github.com/rubensedev/hot-start-gh/issues/68)) ([4901558](https://github.com/rubensedev/hot-start-gh/commit/490155880bcfa99babcc189b951bb7d1865c56ec))
* **release:** pass --repo to gh in sync-integration [no-issue] ([10b1436](https://github.com/rubensedev/hot-start-gh/commit/10b143617199b71a01b1d92364af88ac94cacbe9))


### Chores

* promote sync-integration --repo fix to main ([b419e23](https://github.com/rubensedev/hot-start-gh/commit/b419e239485dd65d7bfb0fcc917905eec0606fb7))
* promote sync-integration --repo fix to main ([#69](https://github.com/rubensedev/hot-start-gh/issues/69)) ([b419e23](https://github.com/rubensedev/hot-start-gh/commit/b419e239485dd65d7bfb0fcc917905eec0606fb7))
* sync main into develop after v0.4.0 ([a4fa013](https://github.com/rubensedev/hot-start-gh/commit/a4fa013104bdbcb09c4bc4f482f0f624595d452a))
* sync main into develop after v0.4.0 ([#67](https://github.com/rubensedev/hot-start-gh/issues/67)) ([a4fa013](https://github.com/rubensedev/hot-start-gh/commit/a4fa013104bdbcb09c4bc4f482f0f624595d452a))

## [0.4.0](https://github.com/rubensedev/hot-start-gh/compare/v0.3.1...v0.4.0) (2026-12-07)


### Features

* **release:** sync production into integration after release ([309e89e](https://github.com/rubensedev/hot-start-gh/commit/309e89ef004a24e530b75f1717320c327b606e02))
* **release:** sync production into integration after release ([#64](https://github.com/rubensedev/hot-start-gh/issues/64)) ([309e89e](https://github.com/rubensedev/hot-start-gh/commit/309e89ef004a24e530b75f1717320c327b606e02))
* **release:** sync production into integration after release [no-issue] ([e59e84f](https://github.com/rubensedev/hot-start-gh/commit/e59e84f36836c970a7e3d75347e6d3df572a6a91))


### Chores

* cut release from develop (post-release sync) ([8a95dc4](https://github.com/rubensedev/hot-start-gh/commit/8a95dc42a706245040fc8d7d1e120136a97709b7))
* cut release from develop (post-release sync) ([#65](https://github.com/rubensedev/hot-start-gh/issues/65)) ([8a95dc4](https://github.com/rubensedev/hot-start-gh/commit/8a95dc42a706245040fc8d7d1e120136a97709b7))
* sync main into develop after 0.3.1 ([4a6b5f1](https://github.com/rubensedev/hot-start-gh/commit/4a6b5f1da75cf857c641ddfe2b764940278ef528))
* sync main into develop after 0.3.1 ([#63](https://github.com/rubensedev/hot-start-gh/issues/63)) ([4a6b5f1](https://github.com/rubensedev/hot-start-gh/commit/4a6b5f1da75cf857c641ddfe2b764940278ef528))
* sync main into develop after 0.3.1 [no-issue] ([10bd040](https://github.com/rubensedev/hot-start-gh/commit/10bd040ddbb864a0cee72e054bb9d50dfb882f6f))

## [0.3.1](https://github.com/rubensedev/hot-start-gh/compare/v0.3.0...v0.3.1) (2026-12-07)


### Fixes

* **release:** keep tags as vX.Y.Z and document release-please ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([30be973](https://github.com/rubensedev/hot-start-gh/commit/30be9734be05c7f3f69b809a3d4730865f54b4ee))
* **release:** keep tags as vX.Y.Z and document release-please ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([46eee10](https://github.com/rubensedev/hot-start-gh/commit/46eee10d8b7ce71ca11e994db50dd6bc014b6c7d))


### Chores

* **release:** promote v-tag fix to main ([#1](https://github.com/rubensedev/hot-start-gh/issues/1)) ([e9ff8bd](https://github.com/rubensedev/hot-start-gh/commit/e9ff8bd520e0024ef4f0357c8bc6377e879fd5aa))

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
