const { gstack } = require('gstack');

async function runTest() {
    const browser = await gstack.launchBrowser();
    const page = await browser.newPage();

    // 打开登录页面
    await page.goto('http://localhost:8080/index.html');

    // 填写用户名和密码
    await page.type('#username', 'user1');
    await page.type('#password', 'hashed_password1');

    // 提交表单
    await page.click('button[type="submit"]');

    // 等待响应
    await page.waitForTimeout(2000);

    // 获取响应文本
    const responseText = await page.$eval('#response', el => el.innerText);
    console.log('Response:', responseText);

    // 检查是否登录成功
    if (responseText.includes('Login successful')) {
        console.log('Login test passed!');
    } else {
        console.log('Login test failed. Response:', responseText);
    }

    // 关闭浏览器
    await browser.close();
}

runTest();