// Une partie complète : douze exemples, toujours « Animal ».
module.exports = async (page) => {
  for (let i = 0; i < 12; i++) {
    await page.click('#bas button:first-child');
    await page.waitForTimeout(700);
  }
};
