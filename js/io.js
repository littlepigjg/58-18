const IOManager = (() => {

    function triggerDownload(content, filename, mime) {
        const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function exportHtml(blocks) {
        var includeAnimations = confirm(
            '是否在导出的HTML中包含动画效果？\n\n' +
            '⚠️ 重要提示：\n' +
            '• 多数邮件客户端（如Outlook、Apple Mail）不支持CSS动画\n' +
            '• 动画仅在Gmail、Yahoo等Webmail的现代浏览器中可能生效\n' +
            '• 用于邮件时建议不包含动画，以确保最佳兼容性\n\n' +
            '点击"确定"包含动画（适合网页展示）\n' +
            '点击"取消"不包含动画（推荐用于邮件）'
        );

        var options = {
            includeAnimations: includeAnimations,
            scrollTrigger: includeAnimations
        };

        const html = TemplateEngine.renderFullHtml(blocks, options);
        const filename = 'email-template-' + Date.now() + '.html';
        triggerDownload(html, filename, 'text/html;charset=utf-8');
    }

    function exportJson(state) {
        const data = {
            version: '1.0',
            createdAt: new Date().toISOString(),
            blocks: state.blocks
        };
        const json = JSON.stringify(data, null, 2);
        const filename = 'email-template-' + Date.now() + '.json';
        triggerDownload(json, filename, 'application/json');
    }

    function importJson(file) {
        return new Promise((resolve, reject) => {
            if (!file) {
                reject(new Error('没有选择文件'));
                return;
            }
            if (!file.name.endsWith('.json')) {
                reject(new Error('请选择JSON文件'));
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (!data.blocks || !Array.isArray(data.blocks)) {
                        reject(new Error('JSON格式不正确：缺少blocks数组'));
                        return;
                    }
                    resolve(data);
                } catch (err) {
                    reject(new Error('JSON解析失败：' + err.message));
                }
            };
            reader.onerror = () => reject(new Error('读取文件失败'));
            reader.readAsText(file, 'utf-8');
        });
    }

    return {
        exportHtml,
        exportJson,
        importJson
    };
})();
