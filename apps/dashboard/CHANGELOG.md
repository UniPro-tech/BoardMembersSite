# Changelog

## [1.17.0](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.16.2...dashboard-v1.17.0) (2026-12-25)


### Features

* add advanced IP address handling to auth configuration ([b51e469](https://github.com/UniPro-tech/BoardMembersSite/commit/b51e469e9a7e160f2bfa86c8e8309f42876eeacf))
* add can_stand and can_vote election pages ([#71](https://github.com/UniPro-tech/BoardMembersSite/issues/71)) ([b65d8a0](https://github.com/UniPro-tech/BoardMembersSite/commit/b65d8a0a8e0c4d5e4c0beed66493cca4e68dc82c))
* add minutes discord bot and growi integration ([#79](https://github.com/UniPro-tech/BoardMembersSite/issues/79)) ([4dec6e3](https://github.com/UniPro-tech/BoardMembersSite/commit/4dec6e3728ece905296e7add01906c4bffef17cb))
* add profile link and update logout functionality in NavUser component ([353c3b9](https://github.com/UniPro-tech/BoardMembersSite/commit/353c3b91de2d921dbea27346829703220baa06a4))
* **dashboard:** add minute detail page and exclude GROWI-deleted minutes from list ([e390dd0](https://github.com/UniPro-tech/BoardMembersSite/commit/e390dd05aef077480d948fe8d0c0bae294eef9a7))
* **dashboard:** exclude GROWI-deleted minutes and render markdown via remark ([7ce0fff](https://github.com/UniPro-tech/BoardMembersSite/commit/7ce0fffe47d29cf2622ad95c588ccf732a99a30d))
* **dashboard:** initialize GROWI client lazily to avoid build error ([ea9debc](https://github.com/UniPro-tech/BoardMembersSite/commit/ea9debc2477b8188e23b6168b2d94e95846e3f76))
* **dashboard:** show review-status minutes in council minutes page ([939817c](https://github.com/UniPro-tech/BoardMembersSite/commit/939817c6da503ba53eb4dc77ecd26e2a614e0709))
* **prisma:** prismaの構成を変更 ([a127dcb](https://github.com/UniPro-tech/BoardMembersSite/commit/a127dcb9e69f034ae0936af1ea27e0e2ff1df7b7))
* update sidebar title to Japanese and add enhancement request template ([635b2f9](https://github.com/UniPro-tech/BoardMembersSite/commit/635b2f9b729151f4de58033b8bb86d5951e1f175))
* 議事録閲覧ページを coming soon で実装 ([#33](https://github.com/UniPro-tech/BoardMembersSite/issues/33)) ([41f3814](https://github.com/UniPro-tech/BoardMembersSite/commit/41f3814896b64f5e79370b11f69307c0c85a2c2e))


### Bug Fixes

* add dotenv to dashboard devDependencies for Prisma config ([f4ed2cb](https://github.com/UniPro-tech/BoardMembersSite/commit/f4ed2cbcf4d6e54fcb3112b98dce48f4bc46d98c))
* comment out unused Support menu item in sidebar ([bbc65f5](https://github.com/UniPro-tech/BoardMembersSite/commit/bbc65f5c0fc8dd7b8a8118a5d7a56000297b89d2))
* copy node_modules from standalone build to reduce image size ([47e5264](https://github.com/UniPro-tech/BoardMembersSite/commit/47e52643d16b032c7b45d44cdef72958ac615a6b))
* correct import path case for election-create-form ([eb376b2](https://github.com/UniPro-tech/BoardMembersSite/commit/eb376b217c35c124f0d9d1dc64ab3f2390b1c45d))
* correct import path case for forms components ([7757ef1](https://github.com/UniPro-tech/BoardMembersSite/commit/7757ef1efa9f06250e6072206c00aff8d2a1b4af))
* **dashboard:** exclude GROWI deleted minutes and fix detail page params ([ef650d7](https://github.com/UniPro-tech/BoardMembersSite/commit/ef650d7a590eda38ad62efc3676b40090459cccb))
* **dashboard:** fix Dockerfile prisma config path for runner stage ([bcbfdca](https://github.com/UniPro-tech/BoardMembersSite/commit/bcbfdcac876bb8ec12c29093fb500425b9e69bdd))
* **dashboard:** fix Dockerfile standalone output paths for monorepo structure ([d596427](https://github.com/UniPro-tech/BoardMembersSite/commit/d5964274b41bf8a480c5cf3d04e9f99148f4a76f))
* **dashboard:** handle undefined id on minute detail page ([b10d968](https://github.com/UniPro-tech/BoardMembersSite/commit/b10d9683f5e96a79d76db4aa12b676cca0207c66))
* **dashboard:** improve GROWI deleted-page detection in minutes list ([9897cfd](https://github.com/UniPro-tech/BoardMembersSite/commit/9897cfd22984c9d4192f961a4f01075e994051ab))
* **dashboard:** use Prisma 7 CLI for migrate deploy in Dockerfile ([ed85772](https://github.com/UniPro-tech/BoardMembersSite/commit/ed85772c411ade85f9fcc69daf88b81114964c85))
* Dockerfileにpnpm-workspace.yamlのコピーを追加 ([8490e11](https://github.com/UniPro-tech/BoardMembersSite/commit/8490e11316de0f271b0e56d621c5b84887563bbc))
* **docker:** update Dockerfile to improve build process and streamline Prisma usage ([dcc1c87](https://github.com/UniPro-tech/BoardMembersSite/commit/dcc1c87590d7bf0e2a3b668d3e569d7073781f90))
* **docker:** update prisma installation command to include @prisma/engines ([a0057d6](https://github.com/UniPro-tech/BoardMembersSite/commit/a0057d6c764f81f5545aad2c115053a5c3c49e45))
* growiの欠如 ([2c1d9bf](https://github.com/UniPro-tech/BoardMembersSite/commit/2c1d9bfe900efd96233ae038781ef81245313b0e))
* install all workspace dependencies in Docker build ([d389b5b](https://github.com/UniPro-tech/BoardMembersSite/commit/d389b5b96e197157e40d1d45e2b6ff3c06d6cbe4))
* missing growi ([ae5afd9](https://github.com/UniPro-tech/BoardMembersSite/commit/ae5afd9e4e05506d28349fd0deb29259d22d1c34))
* prismaのインストール方法を修正し、workspace-rootオプションを削除 ([46ce240](https://github.com/UniPro-tech/BoardMembersSite/commit/46ce2403a29709695966fc36a05be9928dedb91f))
* prismaのインストール時にesbuildを追加 ([d5b41ec](https://github.com/UniPro-tech/BoardMembersSite/commit/d5b41ec8f58ddf3dd16dfa91b01ce5c414e0ce22))
* prismaをworkspace-rootオプションで追加 ([344313e](https://github.com/UniPro-tech/BoardMembersSite/commit/344313e7f35fd0dfc6921e8944a68bace9ce5574))
* rebuild workspace symlinks in Docker builder stage ([021f7a1](https://github.com/UniPro-tech/BoardMembersSite/commit/021f7a1d13f99b555e2009081509c4646caed70a))
* release please ([b9a12ef](https://github.com/UniPro-tech/BoardMembersSite/commit/b9a12efd670d1d84449928f215b0bc5146a22e9d))
* remove genericOAuthClient from client plugins ([0fd6990](https://github.com/UniPro-tech/BoardMembersSite/commit/0fd69909ac374665c89ebecd71eefd104fa6803f))
* remove unnecessary console.log statements from search actions ([cd545d7](https://github.com/UniPro-tech/BoardMembersSite/commit/cd545d792cc803c41d707aa0a06f1c94a0c3fbeb))
* rename CandidateJSON to CandidateDTO in shared classes ([f57286d](https://github.com/UniPro-tech/BoardMembersSite/commit/f57286dfd63096582cfb59f6da7258246f5b0c04))
* resolve biome lint errors in existing code ([4a9fb82](https://github.com/UniPro-tech/BoardMembersSite/commit/4a9fb82e3917603dc03629ff56682712a25fc6ff))
* resolve Docker build workspace dependency error ([4a8407f](https://github.com/UniPro-tech/BoardMembersSite/commit/4a8407f3ec935404f46e0ec78faf1d36a09c1d7c))
* sidebar user card re-render and font size scale inconsistencies ([#77](https://github.com/UniPro-tech/BoardMembersSite/issues/77)) ([fe496e2](https://github.com/UniPro-tech/BoardMembersSite/commit/fe496e2e4ac3cb80fc47483ed25b4c256f6190ce))
* skip prisma contract emit in Docker build ([9e271e4](https://github.com/UniPro-tech/BoardMembersSite/commit/9e271e4264116fec2c12472f6f010a7af77a417e))
* update Dockerfile to correctly copy production assets and node_modules ([ab1a1ea](https://github.com/UniPro-tech/BoardMembersSite/commit/ab1a1ea09d7cb06ece243b9a7345ee777458515d))
* update Dockerfile to streamline production asset copying and correct server path ([827b890](https://github.com/UniPro-tech/BoardMembersSite/commit/827b8908d9e82657ee1ef8fa8e82042b569a7835))
* update Dockerfile to use Node 24 and adjust output paths; update package dependencies and pnpm version; add launch configuration for dashboard development ([fa762a0](https://github.com/UniPro-tech/BoardMembersSite/commit/fa762a0d6ddb1ad1a8c91bcbb8794e03bbaccf6b))
* update feedback URL to point to the enhancement request template ([bb6928b](https://github.com/UniPro-tech/BoardMembersSite/commit/bb6928bb78910e8c6b6740430723a0731602aee4))
* update heading style in ElectionSection component ([843fe21](https://github.com/UniPro-tech/BoardMembersSite/commit/843fe211ec67e42b2a89c13290ee2e8e2791840e))
* update heading styles in ElectionSection and Home components ([f235a14](https://github.com/UniPro-tech/BoardMembersSite/commit/f235a14dfc4b497a47792c36297590f8de2b2e59))
* update Node.js version and correct path for Next.js standalone server in Dockerfile ([8660dba](https://github.com/UniPro-tech/BoardMembersSite/commit/8660dba04505bad0b98b0ad9460d7c3a24dc00c5))
* update Prisma command for Prisma 8 compatibility ([32e7f13](https://github.com/UniPro-tech/BoardMembersSite/commit/32e7f13ae98730ba47064c7c9fdb01e88bb1ff21))
* update server.js path in Dockerfile for Next.js application ([4678fa0](https://github.com/UniPro-tech/BoardMembersSite/commit/4678fa0b26cd8872321fdd5f86b7e406eacc66e0))
* update signIn API for better-auth v1.7 ([239efec](https://github.com/UniPro-tech/BoardMembersSite/commit/239efec5678bae6bf398147765c287594cf07520))
* use named import for ElectionCreateForm ([f8f4386](https://github.com/UniPro-tech/BoardMembersSite/commit/f8f4386f47fc20e9c371640029e0f825efad742e))
* use toJson instead of toJSON for Prisma candidate ([79f9bb9](https://github.com/UniPro-tech/BoardMembersSite/commit/79f9bb9ad5f12b6d7b03e0df610ac6445c0bb4e3))
* versionを発火させたい ([a20f5f8](https://github.com/UniPro-tech/BoardMembersSite/commit/a20f5f8f76e985236c8a03b2ebbad79729c98ebc))
* 折りたたみ表示対応と選挙詳細ページのレイアウト変更 ([#75](https://github.com/UniPro-tech/BoardMembersSite/issues/75)) ([5d1d94e](https://github.com/UniPro-tech/BoardMembersSite/commit/5d1d94ebbe35bc10f1618f80270214f921214976))

## [1.16.2](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.16.1...dashboard-v1.16.2) (2026-12-17)


### Bug Fixes

* **dashboard:** improve GROWI deleted-page detection in minutes list ([9897cfd](https://github.com/UniPro-tech/BoardMembersSite/commit/9897cfd22984c9d4192f961a4f01075e994051ab))

## [1.16.1](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.16.0...dashboard-v1.16.1) (2026-12-17)


### Bug Fixes

* **dashboard:** exclude GROWI deleted minutes and fix detail page params ([ef650d7](https://github.com/UniPro-tech/BoardMembersSite/commit/ef650d7a590eda38ad62efc3676b40090459cccb))
* **dashboard:** handle undefined id on minute detail page ([b10d968](https://github.com/UniPro-tech/BoardMembersSite/commit/b10d9683f5e96a79d76db4aa12b676cca0207c66))

## [1.16.0](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.15.0...dashboard-v1.16.0) (2026-12-17)


### Features

* **dashboard:** add minute detail page and exclude GROWI-deleted minutes from list ([e390dd0](https://github.com/UniPro-tech/BoardMembersSite/commit/e390dd05aef077480d948fe8d0c0bae294eef9a7))

## [1.15.0](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.14.2...dashboard-v1.15.0) (2026-12-17)


### Features

* **dashboard:** initialize GROWI client lazily to avoid build error ([ea9debc](https://github.com/UniPro-tech/BoardMembersSite/commit/ea9debc2477b8188e23b6168b2d94e95846e3f76))

## [1.14.2](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.14.1...dashboard-v1.14.2) (2026-12-17)


### Bug Fixes

* missing growi ([ae5afd9](https://github.com/UniPro-tech/BoardMembersSite/commit/ae5afd9e4e05506d28349fd0deb29259d22d1c34))

## [1.14.1](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.14.0...dashboard-v1.14.1) (2026-12-17)


### Bug Fixes

* growiの欠如 ([2c1d9bf](https://github.com/UniPro-tech/BoardMembersSite/commit/2c1d9bfe900efd96233ae038781ef81245313b0e))

## [1.14.0](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.13.0...dashboard-v1.14.0) (2026-12-17)


### Features

* **dashboard:** exclude GROWI-deleted minutes and render markdown via remark ([7ce0fff](https://github.com/UniPro-tech/BoardMembersSite/commit/7ce0fffe47d29cf2622ad95c588ccf732a99a30d))

## [1.13.0](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.12.0...dashboard-v1.13.0) (2026-12-17)


### Features

* **dashboard:** show review-status minutes in council minutes page ([939817c](https://github.com/UniPro-tech/BoardMembersSite/commit/939817c6da503ba53eb4dc77ecd26e2a614e0709))

## [1.12.0](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.11.4...dashboard-v1.12.0) (2026-12-17)


### Features

* add minutes discord bot and growi integration ([#79](https://github.com/UniPro-tech/BoardMembersSite/issues/79)) ([4dec6e3](https://github.com/UniPro-tech/BoardMembersSite/commit/4dec6e3728ece905296e7add01906c4bffef17cb))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @board/prisma bumped to 1.2.0
    * @board/shared bumped to 1.0.10

## [1.11.4](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.11.3...dashboard-v1.11.4) (2026-12-16)


### Bug Fixes

* sidebar user card re-render and font size scale inconsistencies ([#77](https://github.com/UniPro-tech/BoardMembersSite/issues/77)) ([fe496e2](https://github.com/UniPro-tech/BoardMembersSite/commit/fe496e2e4ac3cb80fc47483ed25b4c256f6190ce))

## [1.11.3](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.11.2...dashboard-v1.11.3) (2026-12-16)


### Bug Fixes

* 折りたたみ表示対応と選挙詳細ページのレイアウト変更 ([#75](https://github.com/UniPro-tech/BoardMembersSite/issues/75)) ([5d1d94e](https://github.com/UniPro-tech/BoardMembersSite/commit/5d1d94ebbe35bc10f1618f80270214f921214976))

## [1.11.2](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.11.1...dashboard-v1.11.2) (2026-12-16)


### Bug Fixes

* update heading style in ElectionSection component ([843fe21](https://github.com/UniPro-tech/BoardMembersSite/commit/843fe211ec67e42b2a89c13290ee2e8e2791840e))

## [1.11.1](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.11.0...dashboard-v1.11.1) (2026-12-16)


### Bug Fixes

* update heading styles in ElectionSection and Home components ([f235a14](https://github.com/UniPro-tech/BoardMembersSite/commit/f235a14dfc4b497a47792c36297590f8de2b2e59))

## [1.11.0](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.10.0...dashboard-v1.11.0) (2026-12-16)


### Features

* add can_stand and can_vote election pages ([#71](https://github.com/UniPro-tech/BoardMembersSite/issues/71)) ([b65d8a0](https://github.com/UniPro-tech/BoardMembersSite/commit/b65d8a0a8e0c4d5e4c0beed66493cca4e68dc82c))

## [1.10.0](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.9.1...dashboard-v1.10.0) (2026-12-16)


### Features

* add profile link and update logout functionality in NavUser component ([353c3b9](https://github.com/UniPro-tech/BoardMembersSite/commit/353c3b91de2d921dbea27346829703220baa06a4))
* update sidebar title to Japanese and add enhancement request template ([635b2f9](https://github.com/UniPro-tech/BoardMembersSite/commit/635b2f9b729151f4de58033b8bb86d5951e1f175))


### Bug Fixes

* comment out unused Support menu item in sidebar ([bbc65f5](https://github.com/UniPro-tech/BoardMembersSite/commit/bbc65f5c0fc8dd7b8a8118a5d7a56000297b89d2))
* update feedback URL to point to the enhancement request template ([bb6928b](https://github.com/UniPro-tech/BoardMembersSite/commit/bb6928bb78910e8c6b6740430723a0731602aee4))

## [1.9.1](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.9.0...dashboard-v1.9.1) (2026-12-16)


### Bug Fixes

* remove unnecessary console.log statements from search actions ([cd545d7](https://github.com/UniPro-tech/BoardMembersSite/commit/cd545d792cc803c41d707aa0a06f1c94a0c3fbeb))

## [1.9.0](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.8.11...dashboard-v1.9.0) (2026-12-16)


### Features

* add advanced IP address handling to auth configuration ([b51e469](https://github.com/UniPro-tech/BoardMembersSite/commit/b51e469e9a7e160f2bfa86c8e8309f42876eeacf))

## [1.8.11](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.8.10...dashboard-v1.8.11) (2026-12-16)


### Bug Fixes

* update Dockerfile to streamline production asset copying and correct server path ([827b890](https://github.com/UniPro-tech/BoardMembersSite/commit/827b8908d9e82657ee1ef8fa8e82042b569a7835))

## [1.8.10](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.8.9...dashboard-v1.8.10) (2026-12-16)


### Bug Fixes

* update Dockerfile to correctly copy production assets and node_modules ([ab1a1ea](https://github.com/UniPro-tech/BoardMembersSite/commit/ab1a1ea09d7cb06ece243b9a7345ee777458515d))

## [1.8.9](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.8.8...dashboard-v1.8.9) (2026-12-16)


### Bug Fixes

* copy node_modules from standalone build to reduce image size ([47e5264](https://github.com/UniPro-tech/BoardMembersSite/commit/47e52643d16b032c7b45d44cdef72958ac615a6b))

## [1.8.8](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.8.7...dashboard-v1.8.8) (2026-12-16)


### Bug Fixes

* update Node.js version and correct path for Next.js standalone server in Dockerfile ([8660dba](https://github.com/UniPro-tech/BoardMembersSite/commit/8660dba04505bad0b98b0ad9460d7c3a24dc00c5))

## [1.8.7](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.8.6...dashboard-v1.8.7) (2026-12-16)


### Bug Fixes

* update server.js path in Dockerfile for Next.js application ([4678fa0](https://github.com/UniPro-tech/BoardMembersSite/commit/4678fa0b26cd8872321fdd5f86b7e406eacc66e0))

## [1.8.6](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.8.5...dashboard-v1.8.6) (2026-12-16)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @board/prisma bumped to 1.1.5
    * @board/shared bumped to 1.0.9

## [1.8.5](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.8.4...dashboard-v1.8.5) (2026-12-16)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @board/prisma bumped to 1.1.4
    * @board/shared bumped to 1.0.8

## [1.8.4](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.8.3...dashboard-v1.8.4) (2026-12-16)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @board/prisma bumped to 1.1.3
    * @board/shared bumped to 1.0.7

## [1.8.3](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.8.2...dashboard-v1.8.3) (2026-12-16)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @board/prisma bumped to 1.1.2
    * @board/shared bumped to 1.0.6

## [1.8.2](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.8.1...dashboard-v1.8.2) (2026-12-16)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @board/prisma bumped to 1.1.1
    * @board/shared bumped to 1.0.5

## [1.8.1](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.8.0...dashboard-v1.8.1) (2026-12-16)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @board/shared bumped to 1.0.4

## [1.8.0](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.16...dashboard-v1.8.0) (2026-12-16)


### Features

* **prisma:** prismaの構成を変更 ([a127dcb](https://github.com/UniPro-tech/BoardMembersSite/commit/a127dcb9e69f034ae0936af1ea27e0e2ff1df7b7))


### Bug Fixes

* **docker:** update Dockerfile to improve build process and streamline Prisma usage ([dcc1c87](https://github.com/UniPro-tech/BoardMembersSite/commit/dcc1c87590d7bf0e2a3b668d3e569d7073781f90))

## [1.7.16](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.15...dashboard-v1.7.16) (2026-12-15)


### Bug Fixes

* **docker:** update prisma installation command to include @prisma/engines ([a0057d6](https://github.com/UniPro-tech/BoardMembersSite/commit/a0057d6c764f81f5545aad2c115053a5c3c49e45))

## [1.7.15](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.14...dashboard-v1.7.15) (2026-12-15)


### Bug Fixes

* **dashboard:** use Prisma 7 CLI for migrate deploy in Dockerfile ([ed85772](https://github.com/UniPro-tech/BoardMembersSite/commit/ed85772c411ade85f9fcc69daf88b81114964c85))

## [1.7.14](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.13...dashboard-v1.7.14) (2026-12-15)


### Bug Fixes

* prismaのインストール時にesbuildを追加 ([d5b41ec](https://github.com/UniPro-tech/BoardMembersSite/commit/d5b41ec8f58ddf3dd16dfa91b01ce5c414e0ce22))

## [1.7.13](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.12...dashboard-v1.7.13) (2026-12-15)


### Bug Fixes

* prismaのインストール方法を修正し、workspace-rootオプションを削除 ([46ce240](https://github.com/UniPro-tech/BoardMembersSite/commit/46ce2403a29709695966fc36a05be9928dedb91f))

## [1.7.12](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.11...dashboard-v1.7.12) (2026-12-15)


### Bug Fixes

* prismaをworkspace-rootオプションで追加 ([344313e](https://github.com/UniPro-tech/BoardMembersSite/commit/344313e7f35fd0dfc6921e8944a68bace9ce5574))

## [1.7.11](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.10...dashboard-v1.7.11) (2026-12-15)


### Bug Fixes

* Dockerfileにpnpm-workspace.yamlのコピーを追加 ([8490e11](https://github.com/UniPro-tech/BoardMembersSite/commit/8490e11316de0f271b0e56d621c5b84887563bbc))

## [1.7.10](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.9...dashboard-v1.7.10) (2026-12-15)


### Bug Fixes

* release please ([b9a12ef](https://github.com/UniPro-tech/BoardMembersSite/commit/b9a12efd670d1d84449928f215b0bc5146a22e9d))

## [1.7.9](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.8...dashboard-v1.7.9) (2026-12-15)


### Bug Fixes

* versionを発火させたい ([a20f5f8](https://github.com/UniPro-tech/BoardMembersSite/commit/a20f5f8f76e985236c8a03b2ebbad79729c98ebc))

## [1.7.8](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.7...dashboard-v1.7.8) (2026-12-15)


### Bug Fixes

* update Dockerfile to use Node 24 and adjust output paths; update package dependencies and pnpm version; add launch configuration for dashboard development ([fa762a0](https://github.com/UniPro-tech/BoardMembersSite/commit/fa762a0d6ddb1ad1a8c91bcbb8794e03bbaccf6b))

## [1.7.7](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.6...dashboard-v1.7.7) (2026-12-15)


### Bug Fixes

* **dashboard:** fix Dockerfile standalone output paths for monorepo structure ([d596427](https://github.com/UniPro-tech/BoardMembersSite/commit/d5964274b41bf8a480c5cf3d04e9f99148f4a76f))

## [1.7.6](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.5...dashboard-v1.7.6) (2026-12-15)


### Bug Fixes

* **dashboard:** fix Dockerfile prisma config path for runner stage ([bcbfdca](https://github.com/UniPro-tech/BoardMembersSite/commit/bcbfdcac876bb8ec12c29093fb500425b9e69bdd))

## [1.7.5](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.4...dashboard-v1.7.5) (2026-12-15)


### Bug Fixes

* correct import path case for election-create-form ([eb376b2](https://github.com/UniPro-tech/BoardMembersSite/commit/eb376b217c35c124f0d9d1dc64ab3f2390b1c45d))
* correct import path case for forms components ([7757ef1](https://github.com/UniPro-tech/BoardMembersSite/commit/7757ef1efa9f06250e6072206c00aff8d2a1b4af))
* install all workspace dependencies in Docker build ([d389b5b](https://github.com/UniPro-tech/BoardMembersSite/commit/d389b5b96e197157e40d1d45e2b6ff3c06d6cbe4))
* rebuild workspace symlinks in Docker builder stage ([021f7a1](https://github.com/UniPro-tech/BoardMembersSite/commit/021f7a1d13f99b555e2009081509c4646caed70a))
* remove genericOAuthClient from client plugins ([0fd6990](https://github.com/UniPro-tech/BoardMembersSite/commit/0fd69909ac374665c89ebecd71eefd104fa6803f))
* rename CandidateJSON to CandidateDTO in shared classes ([f57286d](https://github.com/UniPro-tech/BoardMembersSite/commit/f57286dfd63096582cfb59f6da7258246f5b0c04))
* skip prisma contract emit in Docker build ([9e271e4](https://github.com/UniPro-tech/BoardMembersSite/commit/9e271e4264116fec2c12472f6f010a7af77a417e))
* update signIn API for better-auth v1.7 ([239efec](https://github.com/UniPro-tech/BoardMembersSite/commit/239efec5678bae6bf398147765c287594cf07520))
* use named import for ElectionCreateForm ([f8f4386](https://github.com/UniPro-tech/BoardMembersSite/commit/f8f4386f47fc20e9c371640029e0f825efad742e))
* use toJson instead of toJSON for Prisma candidate ([79f9bb9](https://github.com/UniPro-tech/BoardMembersSite/commit/79f9bb9ad5f12b6d7b03e0df610ac6445c0bb4e3))

## [1.7.4](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.3...dashboard-v1.7.4) (2026-12-14)


### Bug Fixes

* add dotenv to dashboard devDependencies for Prisma config ([f4ed2cb](https://github.com/UniPro-tech/BoardMembersSite/commit/f4ed2cbcf4d6e54fcb3112b98dce48f4bc46d98c))

## [1.7.3](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.2...dashboard-v1.7.3) (2026-12-14)


### Bug Fixes

* update Prisma command for Prisma 8 compatibility ([32e7f13](https://github.com/UniPro-tech/BoardMembersSite/commit/32e7f13ae98730ba47064c7c9fdb01e88bb1ff21))

## [1.7.2](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.1...dashboard-v1.7.2) (2026-12-14)


### Bug Fixes

* resolve Docker build workspace dependency error ([4a8407f](https://github.com/UniPro-tech/BoardMembersSite/commit/4a8407f3ec935404f46e0ec78faf1d36a09c1d7c))

## [1.7.1](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.7.0...dashboard-v1.7.1) (2026-12-14)


### Bug Fixes

* resolve biome lint errors in existing code ([4a9fb82](https://github.com/UniPro-tech/BoardMembersSite/commit/4a9fb82e3917603dc03629ff56682712a25fc6ff))

## [1.7.0](https://github.com/UniPro-tech/BoardMembersSite/compare/dashboard-v1.6.16...dashboard-v1.7.0) (2026-12-14)


### Features

* 議事録閲覧ページを coming soon で実装 ([#33](https://github.com/UniPro-tech/BoardMembersSite/issues/33)) ([41f3814](https://github.com/UniPro-tech/BoardMembersSite/commit/41f3814896b64f5e79370b11f69307c0c85a2c2e))
