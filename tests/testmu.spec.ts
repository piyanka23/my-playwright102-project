import { test, expect } from '@playwright/test';

// BASE_URL comes from the environment (.env locally, hyperexecute.yaml on the grid)
const baseUrl = process.env.BASE_URL ?? 'https://www.testmuai.com/selenium-playground/';

test.describe('TestMu AI Selenium Playground Scenarios', () => {
  test('Test Scenario 1: should validate message input and display', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });

    // 1. Open the Selenium Playground
    await page.goto(baseUrl);

    // 2. Click "Simple Form Demo"
    await page.getByText('Simple Form Demo').click();

    // 3. Validate the URL contains "simple-form-demo"
    await expect(page).toHaveURL(/simple-form-demo/);

    // 4. Create a variable for a string value
    const messageText = 'Welcome to TestMu AI';

    // 5. Enter the variable in the "Enter Message" text box
    const msgInput = page.getByRole('textbox', { name: 'Please enter your Message', exact: true });
    await msgInput.fill(messageText);
    await expect(msgInput).toHaveValue(messageText);

    // 6. Click "Get Checked Value"
    await page.getByRole('button', { name: 'Get Checked Value' }).click();

    // 7. Validate the same message is shown under "Your Message:"
    await expect(page.locator('#message')).toHaveText(messageText);
  });

  test('Test Scenario 2: should drag slider to value 95', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });

    // 1. Open the Selenium Playground and click "Drag & Drop Sliders"
    await page.goto(baseUrl);
    await page.getByText('Drag & Drop Sliders').click();
    await expect(page).toHaveURL(/drag-drop-range-sliders-demo/);

    // 2. Select the slider labelled "Default value 15" (found by its label, not its position)
    const slider = page.locator('xpath=//*[normalize-space(.)="Default value 15"]/following::input[@type="range"][1]');
    const rangeOutput = page.locator('#rangeSuccess');
    await expect(slider).toBeVisible();

    // Drag the thumb towards 95 using the slider's real min/max values
    const min = Number(await slider.getAttribute('min'));
    const max = Number(await slider.getAttribute('max'));
    const box = await slider.boundingBox();
    if (!box) throw new Error('Slider "Default value 15" has no bounding box');

    const targetX = box.x + ((95 - min) / (max - min)) * box.width;
    const centerY = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width / 2, centerY);
    await page.mouse.down();
    await page.mouse.move(targetX, centerY, { steps: 10 });
    await page.mouse.up();

    // Fine-tune one step at a time if the drag landed on a neighbouring value
    for (let i = 0; i < 20 && Number(await slider.inputValue()) !== 95; i++) {
      const current = Number(await slider.inputValue());
      await slider.press(current < 95 ? 'ArrowRight' : 'ArrowLeft');
    }

    // Validate the range value shows 95
    await expect(slider).toHaveValue('95');
    await expect(rangeOutput).toHaveText('95');
  });

  test('Test Scenario 3: should validate form submission with required fields', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });

    // 1. Open the Selenium Playground and click "Input Form Submit"
    await page.goto(baseUrl);
    await page.getByText('Input Form Submit').click();
    await expect(page).toHaveURL(/input-form-demo/);

    // 2. Click "Submit" without filling in any information
    await page.getByRole('button', { name: 'Submit', exact: true }).click();

    // 3. Assert the "Please fill in this field." browser message
    // Chrome shows "Please fill out this field.", so accept either wording
    const nameInput = page.locator('#name');
    const validationMessage = await nameInput.evaluate((el: HTMLInputElement) => el.validationMessage);
    expect(validationMessage).toMatch(/^Please fill (in|out) this field\.$/);

    // 4. Fill in Name, Email and the other fields
    await nameInput.fill('John Doe');
    await page.locator('#inputEmail4').fill('john.doe@example.com');
    await page.locator('#inputPassword4').fill('SecurePass123');
    await page.locator('[name="company"]').fill('LambdaTest Inc');
    await page.locator('#websitename').fill('https://www.lambdatest.com');

    // 5. Select "United States" from the Country drop-down by its text
    await page.locator('[name="country"]').selectOption({ label: 'United States' });

    // 6. Fill in the remaining fields and submit
    await page.locator('#inputCity').fill('San Francisco');
    await page.locator('[name="address_line1"]').fill('123 Main Street');
    await page.locator('[name="address_line2"]').fill('Suite 100');
    await page.locator('#inputState').fill('California');
    await page.locator('[name="zip"]').fill('94102');
    await page.getByRole('button', { name: 'Submit', exact: true }).click();

    // 7. Validate the success message
    const successMessage = page.locator('.success-msg');
    await expect(successMessage).toBeVisible();
    await expect(successMessage).toContainText('Thanks for contacting us, we will get back to you shortly.');
  });
});
