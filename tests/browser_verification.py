from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE_URL = "http://127.0.0.1:4185"
ARTIFACTS = Path("artifacts")
ARTIFACTS.mkdir(exist_ok=True)

errors = []
failed_requests = []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
    page.add_init_script("Math.random = () => 0;")
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("requestfailed", lambda request: failed_requests.append(f"{request.url}: {request.failure}"))
    page.goto(BASE_URL)
    page.wait_for_load_state("networkidle")

    expect(page.locator("#setup-screen")).to_be_visible()
    expect(page.locator("#start-game")).to_have_text("Start game")
    page.screenshot(path=str(ARTIFACTS / "setup-desktop.png"), full_page=True)

    page.locator("#player-1-name").fill("Ada")
    page.locator("#player-2-name").fill("Ben")
    page.locator("#question-count").select_option("2")
    page.locator("#sentence-bank-input").fill("Are there any apples in the refrigerator?\nA red apple.")
    page.locator("#start-game").click()
    expect(page.locator("#game-screen")).to_be_visible()
    expect(page.locator("#player-1-panel")).to_have_class(lambda value: "active" in value)
    expect(page.locator(".sentence-word")).to_have_count(7)
    expect(page.locator("#sentence-board")).to_contain_text("?")
    page.screenshot(path=str(ARTIFACTS / "game-start-desktop.png"), full_page=True)

    # Confirm gates judgment: score remains unchanged until Confirm.
    page.locator("#guess-letter").click()
    page.locator("#answer-input").fill("The letter R")
    page.locator("#review-answer").click()
    expect(page.locator("#confirmation-panel")).to_be_visible()
    expect(page.locator("#player-1-score")).to_have_text("0")
    page.locator("#confirm-answer").click()
    expect(page.locator("#player-1-score")).to_have_text("6")
    expect(page.locator(".sentence-character.player1")).to_have_count(6)
    expect(page.locator("#player-2-panel")).to_have_class(lambda value: "active" in value)

    # A miss adds one robot stage and changes turn.
    page.locator("#guess-letter").click()
    page.locator("#answer-input").fill("X")
    page.locator("#review-answer").click()
    page.locator("#confirm-answer").click()
    expect(page.locator("#player-2-mistakes")).to_have_text("1 / 6")
    expect(page.locator("#player-2-robot")).to_be_visible()
    expect(page.locator("#feedback-message")).to_contain_text("There is no X")

    # First duplicate keeps the player; second duplicate ends the turn.
    for duplicate_index in range(2):
        page.locator("#guess-letter").click()
        page.locator("#answer-input").fill("R")
        page.locator("#review-answer").click()
        page.locator("#confirm-answer").click()
        if duplicate_index == 0:
            expect(page.locator("#player-1-panel")).to_have_class(lambda value: "active" in value)
            expect(page.locator("#feedback-message")).to_contain_text("Ada")
    expect(page.locator("#player-1-mistakes")).to_have_text("2 / 6")
    expect(page.locator("#player-2-panel")).to_have_class(lambda value: "active" in value)

    # Complete-sentence comparison ignores case and punctuation and opens a round summary.
    page.locator("#challenge-sentence").click()
    page.locator("#answer-input").fill("ARE THERE ANY APPLES IN THE REFRIGERATOR!!!")
    page.locator("#review-answer").click()
    old_score = int(page.locator("#player-2-score").inner_text())
    page.locator("#confirm-answer").click()
    expect(page.locator("#summary-dialog")).to_be_visible()
    assert int(page.locator("#player-2-score").inner_text()) > old_score
    expect(page.locator("#summary-content")).to_contain_text("Read the sentence together")
    page.screenshot(path=str(ARTIFACTS / "question-summary.png"), full_page=True)

    # Next question resets mistakes, keeps totals, and teacher input follows confirmation.
    total_before = int(page.locator("#player-1-score").inner_text()) + int(page.locator("#player-2-score").inner_text())
    page.locator("#next-question").click()
    expect(page.locator("#question-progress")).to_have_text("Question 2 / 2")
    expect(page.locator("#player-1-mistakes")).to_have_text("0 / 6")
    expect(page.locator("#player-2-mistakes")).to_have_text("0 / 6")
    assert int(page.locator("#player-1-score").inner_text()) + int(page.locator("#player-2-score").inner_text()) == total_before
    page.locator("#teacher-controls").evaluate("el => el.open = true")
    page.locator("#teacher-answer").fill("A")
    page.locator("#teacher-submit").click()
    expect(page.locator("#confirmation-panel")).to_be_visible()
    page.locator("#confirm-answer").click()
    expect(page.locator("#used-letters")).to_contain_text("A")

    # Skip finishes the fixed question count and reaches a final result.
    page.locator("#skip-question").click()
    expect(page.locator("#summary-dialog")).to_be_visible()
    page.locator("#next-question").click()
    expect(page.locator("#summary-content")).to_contain_text("Game over")
    page.screenshot(path=str(ARTIFACTS / "game-over.png"), full_page=True)

    # A fresh zero-score one-question game verifies the tie path.
    page.locator("#back-setup").click()
    page.locator("#question-count").select_option("1")
    page.locator("#start-game").click()
    page.locator("#teacher-controls").evaluate("el => el.open = true")
    page.locator("#skip-question").click()
    page.locator("#next-question").click()
    expect(page.locator("#summary-content")).to_contain_text("It's a Tie!")
    page.locator("#back-setup").click()

    # Tablet layout has no horizontal overflow and retains all primary controls.
    page.set_viewport_size({"width": 768, "height": 1024})
    page.locator("#start-game").click()
    assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
    expect(page.locator("#guess-letter")).to_be_visible()
    expect(page.locator("#challenge-sentence")).to_be_visible()
    page.screenshot(path=str(ARTIFACTS / "game-tablet.png"), full_page=True)

    assert not errors, f"Console errors: {errors}"
    assert not failed_requests, f"Failed requests: {failed_requests}"
    browser.close()

print("Browser acceptance passed: setup, confirmation gate, hit, miss, duplicate retry, sentence challenge, summaries, teacher fallback, tie, responsive layout, and clean console.")
