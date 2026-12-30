"""Run with a local static server or PASHU_URL pointing to a deployment."""
import os
from playwright.sync_api import sync_playwright, expect

url = os.environ.get("PASHU_URL", "http://localhost:8180")
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
    for width in (390, 1280):
        page = browser.new_page(viewport={"width": width, "height": 900})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        expect(page.locator("#profiles article")).to_have_count(14)
        assert page.locator("figure img").evaluate("img => img.naturalWidth > 0")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.get_by_role("link", name="Explore the library").click()
        page.locator("#group").select_option("buffalo")
        expect(page.locator("#profiles article")).to_have_count(6)
        page.locator("#query").fill("Murrah")
        expect(page.locator("#profiles article")).to_have_count(1)
        page.get_by_text("Visible traits", exact=True).click()
        page.locator("#query").fill("unmatched")
        expect(page.locator("#count")).to_contain_text("No matching breeds")
        page.locator("#breed").select_option("Gir")
        page.locator("#notes").fill("Long ears observed")
        page.locator("#photo").set_input_files("public/assets/gir.webp")
        page.get_by_role("button", name="Save observation").click()
        expect(page.locator("#entries")).to_contain_text("Long ears observed")
        page.reload()
        expect(page.locator("#entries img")).to_be_visible()
        page.on("dialog", lambda dialog: dialog.accept())
        page.get_by_role("button", name="Delete observation").click()
        expect(page.locator("#entries article")).to_have_count(0)
        assert not errors, errors
        page.close()
    browser.close()
print("Mobile and desktop field guide checks passed")
