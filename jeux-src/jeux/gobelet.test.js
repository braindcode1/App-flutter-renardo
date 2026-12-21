// Une partie complète : six manches, on touche toujours le gobelet du milieu dès que la question est posée.
module.exports = async (page) => {
  for (let i = 0; i < 6; i++) {
    await page.waitForFunction(() => document.querySelector('#consigne').textContent.startsWith('Où est'), null, { timeout: 30000 });
    await page.waitForTimeout(150);
    await page.mouse.click(206, 550);
    await page.waitForFunction(() => !document.querySelector('#consigne').textContent.startsWith('Où est'), null, { timeout: 5000 });
  }
};
