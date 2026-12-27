#!/bin/bash
# CLOUD COMPILE: render this work folder on GitHub Actions (free, parallel runners) instead of this computer.
# Needs: the GitHub CLI `gh`, logged in (`gh auth login`) with PUSH rights to the private source/release repo (stand-for-you/video_gen)
# and workflow-dispatch rights on the public render repo (stand-for-you/R_gen_video).
# The work folder is pushed ONLY to the private repo (`stand-for-you/video_gen`), then the public runner repo (`stand-for-you/R_gen_video`)
# checks out the private branch in memory and runs TWO independent workflows in parallel:
#   - compile-long.yml  (Workflow 1: long-form YouTube video, 20 parallel jobs per segment)
#   - compile-other.yml (Workflow 2: Reels, subtitles, captions, thumbnails, upload details, 20 parallel jobs per Reel part)
# Both workflows publish their respective deliverables to the SAME GitHub Release tag (<File_Prefix>) on `stand-for-you/video_gen`.
#
# Run from the work folder AFTER: tts, build_shots, quality_gate shots, mix, loud, subs, QA sheets (same point as tools/render.sh).
#   bash tools/cloud_compile.sh start <render_owner/repo> <File_Prefix> [all|long|other|reel|thumbs] [private_owner/repo] [branch]
#   bash tools/cloud_compile.sh wait  <render_owner/repo> <RUN_ID[,RUN_ID2]>   -> waits up to 9 minutes; run again until it says DONE
#   bash tools/cloud_compile.sh get   <render_owner/repo> <RUN_ID[,RUN_ID2]> <File_Prefix> [private_owner/repo] -> downloads into final/
# Then still run `python3 tools/quality_gate.py video ...` on the downloaded videos (the runner already wrote final/QUALITY_GATE*.txt).
set -e
cd "$(dirname "$0")/.."
CMD="${1:?start | wait | get}"; REPO="${2:?render owner/repo, e.g. stand-for-you/R_gen_video}"
[[ "$REPO" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]] || { echo "bad repo name $REPO"; exit 1; }
command -v gh > /dev/null || { echo "ERROR: GitHub CLI 'gh' is not installed (https://cli.github.com)"; exit 1; }
gh auth status > /dev/null 2>&1 || { echo "ERROR: gh is not logged in. Run: gh auth login"; exit 1; }

default_private_repo() {
  if [ -n "${RELEASE_REPO:-}" ]; then echo "$RELEASE_REPO"
  elif [ -n "${SOURCE_REPO:-}" ]; then echo "$SOURCE_REPO"
  elif [ "$REPO" = "stand-for-you/R_gen_video" ]; then echo "stand-for-you/video_gen"
  else echo "$REPO"
  fi
}

dispatch_and_find() {
  local WF="$1" TARGET_ARG="$2" T="$3" PRIV_REPO="$4" BRANCH="$5"
  local TS RUN=""
  TS=$(date -u +%Y-%m-%dT%H:%M:%SZ)
  if [ "$WF" = "compile-long.yml" ]; then
    gh workflow run "$WF" -R "$REPO" --ref main \
      -f source_branch="$BRANCH" -f file_prefix="$T" \
      -f source_repo="$PRIV_REPO" -f release_repo="$PRIV_REPO"
  else
    gh workflow run "$WF" -R "$REPO" --ref main \
      -f source_branch="$BRANCH" -f file_prefix="$T" -f target="$TARGET_ARG" \
      -f source_repo="$PRIV_REPO" -f release_repo="$PRIV_REPO"
  fi
  for _ in $(seq 1 30); do
    sleep 4
    RUN=$(gh run list -R "$REPO" --workflow "$WF" --event workflow_dispatch --limit 10 --json databaseId,createdAt -q "[.[] | select(.createdAt >= \"$TS\")] | .[0].databaseId")
    [ -n "$RUN" ] && break
  done
  [ -n "$RUN" ] || { echo "ERROR: the $WF run did not appear; check https://github.com/$REPO/actions" >&2; exit 1; }
  echo "$RUN"
}

if [ "$CMD" = start ]; then
  T="${3:?give a file prefix, e.g. I_Know_Youre_Awake}"; WHAT="${4:-all}"
  PRIV_REPO="${5:-$(default_private_repo)}"
  BRANCH="${6:-main}"
  [[ "$PRIV_REPO" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]] || { echo "bad private repo name $PRIV_REPO"; exit 1; }
  [[ "$T" =~ ^[A-Za-z0-9_-]{1,80}$ ]] || { echo "bad file prefix $T (letters, numbers, _ and - only)"; exit 1; }
  case "$WHAT" in all|long|other|reel|thumbs) ;; *) echo "bad target $WHAT"; exit 1;; esac
  [ -f src/shots_long.json ] || [ -f src/shots_reel.json ] || { echo "ERROR: run tools/build_shots.py first"; exit 1; }
  for k in long reel; do
    [ -d "audio/$k" ] && { [ -f "audio/$k/final_safe.m4a" ] || python3 tools/safe_audio.py "$k"; }   # the runners get finished audio, not .wav
  done
  [ -f out/en.srt ] && [ -f out/hi.srt ] || { [ -f audio/long/timing.json ] && [ -f story/hindi_long.txt ] && python3 tools/subs.py long || true; }
  [ -f audio/reel/captions.ass ] || { [ -f audio/reel/timing.json ] && python3 tools/subs.py reel || true; }
  # PART PLAN: decide here (not on the runner) how the story is cut into <= 3 minute parts, so the
  # plan is committed with the story and the chat can report the cuts before a single frame is drawn.
  [ -f audio/long/timing.json ] && python3 tools/split_plan.py long --show
  [ -f src/shots_reel.json ] && [ -f audio/reel/timing.json ] && python3 tools/split_plan.py reel --show
  python3 tools/split_media.py all        # cut the sound and the captions at the same instants
  python3 tools/targets.py "$WHAT"        # the videos this story makes, 20 cloud jobs each
  D=.cloud/repo
  if [ -d "$D/.git" ]; then
    git -C "$D" remote set-url origin "https://github.com/$PRIV_REPO.git" 2>/dev/null || true
    git -C "$D" fetch -q --depth 1 origin "$BRANCH" 2>/dev/null && git -C "$D" checkout -q -B "$BRANCH" FETCH_HEAD || git -C "$D" checkout -q -B "$BRANCH"
  else
    rm -rf "$D"; mkdir -p .cloud
    gh repo clone "$PRIV_REPO" "$D" -- -q --depth 1 --branch "$BRANCH" 2>/dev/null || { gh repo clone "$PRIV_REPO" "$D" -- -q --depth 1 && git -C "$D" checkout -q -B "$BRANCH"; }
  fi
  # mirror this work folder into the private repo (heavy and generated folders stay out; see .gitignore)
  # the compiler itself (.github, ci) stays in the repo; a newer copy from this folder overwrites it
  find "$D" -mindepth 1 -maxdepth 1 ! -name .git ! -name .github ! -name ci ! -name README.md -exec rm -rf {} +
  tar --exclude=./node_modules --exclude=./.cloud --exclude=./.cache --exclude=./build --exclude=./renders --exclude=./final --exclude=./qa \
      --exclude=./models --exclude='*.wav' --exclude=./.browser --exclude='__pycache__' -cf - . | (cd "$D" && tar -xf -)
  git -C "$D" add -A
  ID=(); [ -n "$(git -C "$D" config user.email)" ] || ID=(-c user.name="Scroll Kaos" -c user.email="scroll-kaos@localhost")
  git -C "$D" ${ID[@]+"${ID[@]}"} commit -q -m "compile $T ($WHAT) [skip ci]" || echo "(no file changes; compiling the current repo content)"
  git -C "$D" push -q origin "HEAD:$BRANCH"

  RUNS=()
  if [ "$WHAT" = all ] || [ "$WHAT" = long ]; then
    LONG_RUN=$(dispatch_and_find compile-long.yml long "$T" "$PRIV_REPO" "$BRANCH")
    echo "LONG_RUN_ID=$LONG_RUN"
    RUNS+=("$LONG_RUN")
  fi
  if [ "$WHAT" = all ] || [ "$WHAT" = other ] || [ "$WHAT" = reel ] || [ "$WHAT" = thumbs ]; then
    OT="$WHAT"; [ "$OT" = all ] && OT="other"
    OTHER_RUN=$(dispatch_and_find compile-other.yml "$OT" "$T" "$PRIV_REPO" "$BRANCH")
    echo "OTHER_RUN_ID=$OTHER_RUN"
    RUNS+=("$OTHER_RUN")
  fi
  JOINED=$(IFS=,; echo "${RUNS[*]}")
  echo "RUN_ID=$JOINED"
  echo "source:  $PRIV_REPO@$BRANCH"
  for R_ID in "${RUNS[@]}"; do
    echo "watch:   https://github.com/$REPO/actions/runs/$R_ID"
  done
  echo "release: https://github.com/$PRIV_REPO/releases/tag/$T"
  echo "next:    bash tools/cloud_compile.sh wait $REPO $JOINED"
elif [ "$CMD" = wait ]; then
  RUN_ARG="${3:?RUN_ID[,RUN_ID2]}"
  IFS=',' read -ra RUNS <<< "$RUN_ARG"
  end=$(( $(date +%s) + 540 ))
  while :; do
    ALL_DONE=1
    ANY_FAIL=0
    FAILED_IDS=()
    for R_ID in "${RUNS[@]}"; do
      S=$(gh run view "$R_ID" -R "$REPO" --json status,conclusion -q '.status + " " + (.conclusion // "")')
      echo "$(date +%H:%M:%S) [$R_ID] $S"
      case "$S" in
        completed\ success) ;;
        completed\ *) ANY_FAIL=1; FAILED_IDS+=("$R_ID") ;;
        *) ALL_DONE=0 ;;
      esac
    done
    if [ "$ALL_DONE" = "1" ]; then
      if [ "$ANY_FAIL" = "1" ]; then
        echo "DONE: FAILED (${FAILED_IDS[*]}). See:"
        for F_ID in "${FAILED_IDS[@]}"; do
          echo "  gh run view $F_ID -R $REPO --log-failed"
        done
        exit 2
      fi
      echo "DONE: success. next: bash tools/cloud_compile.sh get $REPO $RUN_ARG <File_Prefix>"
      exit 0
    fi
    [ "$(date +%s)" -ge "$end" ] && { echo "still running: run this command again"; exit 0; }
    sleep 45
  done
elif [ "$CMD" = get ]; then
  RUN_ARG="${3:?RUN_ID[,RUN_ID2]}"; T="${4:?File_Prefix}"
  PRIV_REPO="${5:-$(default_private_repo)}"
  [[ "$T" =~ ^[A-Za-z0-9_-]{1,80}$ ]] || { echo "bad file prefix $T"; exit 1; }
  rm -rf .cloud/dl; mkdir -p .cloud/dl final   # fresh folder: gh does not overwrite files that already exist
  IFS=',' read -ra RUNS <<< "$RUN_ARG"
  GOT_ANY=0
  for R_ID in "${RUNS[@]}"; do
    for ART in "scroll-kaos-long-$T" "scroll-kaos-other-$T" "scroll-kaos-$T"; do
      if gh run download "$R_ID" -R "$REPO" -n "$ART" -D .cloud/dl 2>/dev/null; then
        GOT_ANY=1
      fi
    done
  done
  if [ "$GOT_ANY" = "0" ]; then
    echo "artifacts not found on $REPO run(s) $RUN_ARG; downloading release $T from $PRIV_REPO..."
    gh release download "$T" -R "$PRIV_REPO" -D .cloud/dl --clobber
  fi
  cp -f .cloud/dl/* final/ && rm -rf .cloud/dl
  ls -la final
  for qg in final/QUALITY_GATE*.txt; do
    [ -f "$qg" ] && grep -E "^(==|FAIL|QUALITY|SRT)" "$qg" || true
  done
else
  echo "use: start | wait | get"; exit 1
fi
