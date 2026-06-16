const TemplateEngine = (() => {

    const ANIMATION_KEYFRAMES = {
        'fade': `@keyframes fade {
            from { opacity: 0; }
            to { opacity: 1; }
        }`,
        'slide-up': `@keyframes slide-up {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
        }`,
        'slide-down': `@keyframes slide-down {
            from { opacity: 0; transform: translateY(-30px); }
            to { opacity: 1; transform: translateY(0); }
        }`,
        'slide-left': `@keyframes slide-left {
            from { opacity: 0; transform: translateX(30px); }
            to { opacity: 1; transform: translateX(0); }
        }`,
        'slide-right': `@keyframes slide-right {
            from { opacity: 0; transform: translateX(-30px); }
            to { opacity: 1; transform: translateX(0); }
        }`,
        'zoom-in': `@keyframes zoom-in {
            from { opacity: 0; transform: scale(0.8); }
            to { opacity: 1; transform: scale(1); }
        }`,
        'bounce': `@keyframes bounce {
            0% { opacity: 0; transform: translateY(20px); }
            50% { transform: translateY(-5px); }
            70% { transform: translateY(3px); }
            100% { opacity: 1; transform: translateY(0); }
        }`,
        'flip': `@keyframes flip {
            from { opacity: 0; transform: perspective(400px) rotateX(90deg); }
            to { opacity: 1; transform: perspective(400px) rotateX(0); }
        }`
    };

    function escapeHtml(str) {
        if (!str) return '';
        var div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function paddingStyle(d) {
        return 'padding: ' + (d.paddingTop || 0) + 'px ' + (d.paddingRight || 0) + 'px ' + (d.paddingBottom || 0) + 'px ' + (d.paddingLeft || 0) + 'px;';
    }

    function animationStyle(d) {
        if (!d.animationType) return '';
        var duration = d.animationDuration || 500;
        var delay = d.animationDelay || 0;
        return 'animation: ' + d.animationType + ' ' + duration + 'ms ease ' + delay + 'ms forwards; ';
    }

    function collectAnimationTypes(blocks) {
        var types = {};
        function walk(blockList) {
            blockList.forEach(function(b) {
                if (b.data && b.data.animationType && ANIMATION_KEYFRAMES[b.data.animationType]) {
                    types[b.data.animationType] = true;
                }
                if (b.type === 'columns' && b.data && b.data.children) {
                    b.data.children.forEach(function(col) {
                        if (col.blocks) {
                            walk(col.blocks);
                        }
                    });
                }
            });
        }
        walk(blocks);
        return Object.keys(types);
    }

    function generateAnimationStyles(blocks) {
        var types = collectAnimationTypes(blocks);
        if (types.length === 0) return '';
        return types.map(function(t) { return ANIMATION_KEYFRAMES[t]; }).join('\n');
    }

    function buildAnimationAttrs(d, options) {
        options = options || {};
        var result = { style: '', data: '' };

        if (!d.animationType) {
            return result;
        }

        var duration = d.animationDuration || 500;
        var delay = d.animationDelay || 0;

        if (options.scrollTrigger) {
            result.style = 'opacity: 0; ';
            result.data = ' data-animation-type="' + d.animationType + '"' +
                ' data-animation-duration="' + duration + '"' +
                ' data-animation-delay="' + delay + '"';
        } else if (options.includeAnimations) {
            result.style = animationStyle(d);
        }

        return result;
    }

    function renderHeading(block, options) {
        var d = block.data;
        var tag = 'h' + (d.level || 1);
        var align = d.align || 'center';
        var fontSize = d.fontSize || 28;
        var color = d.color || '#1f2937';
        var fontWeight = d.fontWeight || 'bold';
        var text = escapeHtml(d.text);
        var style = paddingStyle(d);
        var animAttrs = buildAnimationAttrs(d, options);

        return '<table border="0" cellpadding="0" cellspacing="0" width="100%" style="' + style + animAttrs.style + '"' + animAttrs.data + '>' +
            '<tr><td align="' + align + '">' +
                '<' + tag + ' style="margin:0;font-size:' + fontSize + 'px;color:' + color + ';font-weight:' + fontWeight + ';line-height:1.3;font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Arial, sans-serif;">' + text + '</' + tag + '>' +
            '</td></tr></table>';
    }

    function renderParagraph(block, options) {
        var d = block.data;
        var align = d.align || 'left';
        var fontSize = d.fontSize || 14;
        var lineHeight = d.lineHeight || 1.6;
        var color = d.color || '#4b5563';
        var text = escapeHtml(d.text).replace(/\n/g, '<br>');
        var style = paddingStyle(d);
        var animAttrs = buildAnimationAttrs(d, options);

        return '<table border="0" cellpadding="0" cellspacing="0" width="100%" style="' + style + animAttrs.style + '"' + animAttrs.data + '>' +
            '<tr><td align="' + align + '">' +
                '<p style="margin:0;font-size:' + fontSize + 'px;line-height:' + lineHeight + ';color:' + color + ';font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Arial, sans-serif;">' + text + '</p>' +
            '</td></tr></table>';
    }

    function renderImage(block, options) {
        var d = block.data;
        var align = d.align || 'center';
        var width = d.width || 100;
        var src = escapeHtml(d.src);
        var alt = escapeHtml(d.alt || '');
        var href = d.href ? escapeHtml(d.href) : '';
        var style = paddingStyle(d);
        var animAttrs = buildAnimationAttrs(d, options);

        var imgHtml = '<img src="' + src + '" alt="' + alt + '" style="display:block;max-width:100%;width:' + width + '%;height:auto;border:0;outline:none;text-decoration:none;" width="' + width + '%" />';
        if (href) {
            imgHtml = '<a href="' + href + '" target="_blank" style="text-decoration:none;">' + imgHtml + '</a>';
        }

        return '<table border="0" cellpadding="0" cellspacing="0" width="100%" style="' + style + animAttrs.style + '"' + animAttrs.data + '>' +
            '<tr><td align="' + align + '">' + imgHtml + '</td></tr></table>';
    }

    function renderButton(block, options) {
        var d = block.data;
        var bgColor = d.backgroundColor || '#667eea';
        var textColor = d.color || '#ffffff';
        var borderRadius = d.borderRadius || 6;
        var padV = d.paddingVertical || 12;
        var padH = d.paddingHorizontal || 28;
        var fontSize = d.fontSize || 15;
        var fontWeight = d.fontWeight || 'bold';
        var btnHref = escapeHtml(d.href || '#');
        var btnText = escapeHtml(d.text);
        var align = d.align || 'center';
        var style = paddingStyle(d);
        var animAttrs = buildAnimationAttrs(d, options);

        return '<table border="0" cellpadding="0" cellspacing="0" width="100%" style="' + style + animAttrs.style + '"' + animAttrs.data + '>' +
            '<tr><td align="' + align + '">' +
                '<table border="0" cellpadding="0" cellspacing="0" style="border-collapse:separate !important;">' +
                    '<tr><td style="border-radius:' + borderRadius + 'px;background-color:' + bgColor + ';">' +
                        '<a href="' + btnHref + '" target="_blank" style="display:inline-block;padding:' + padV + 'px ' + padH + 'px;border-radius:' + borderRadius + 'px;background:' + bgColor + ';color:' + textColor + ';text-decoration:none;font-size:' + fontSize + 'px;font-weight:' + fontWeight + ';font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Arial, sans-serif;">' + btnText + '</a>' +
                    '</td></tr>' +
                '</table>' +
            '</td></tr></table>';
    }

    function renderDivider(block, options) {
        var d = block.data;
        var lineStyle = d.style || 'solid';
        var color = d.color || '#e5e7eb';
        var thickness = d.thickness || 1;
        var width = d.width || 100;
        var style = paddingStyle(d);
        var animAttrs = buildAnimationAttrs(d, options);

        return '<table border="0" cellpadding="0" cellspacing="0" width="100%" style="' + style + animAttrs.style + '"' + animAttrs.data + '>' +
            '<tr><td align="center">' +
                '<table border="0" cellpadding="0" cellspacing="0" width="' + width + '%">' +
                    '<tr><td style="border-top:' + thickness + 'px ' + lineStyle + ' ' + color + ';font-size:1px;line-height:1px;">&nbsp;</td></tr>' +
                '</table>' +
            '</td></tr></table>';
    }

    function renderColumns(block, options) {
        var d = block.data;
        var columns = d.columns || 2;
        var widthPct = Math.floor(100 / columns);
        var style = paddingStyle(d);
        var columnsHtml = '';
        var animAttrs = buildAnimationAttrs(d, options);

        for (var i = 0; i < columns; i++) {
            var col = d.children[i];
            var innerContent = '';
            if (col && col.blocks && col.blocks.length > 0) {
                innerContent = col.blocks.map(function(b) { return renderBlock(b, options); }).join('\n');
            }
            columnsHtml += '<td valign="top" width="' + widthPct + '%" style="width:' + widthPct + '%;">' +
                '<table border="0" cellpadding="0" cellspacing="0" width="100%">' +
                    innerContent +
                '</table></td>';
        }

        return '<!--[if mso]>' +
            '<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%"><tr>' +
            '<![endif]-->' +
            '<table border="0" cellpadding="0" cellspacing="0" width="100%" style="' + style + animAttrs.style + '"' + animAttrs.data + '>' +
                '<tr><td>' +
                    '<table border="0" cellpadding="0" cellspacing="0" width="100%">' +
                        '<tr>' + columnsHtml + '</tr>' +
                    '</table>' +
                '</td></tr>' +
            '</table>' +
            '<!--[if mso]>' +
            '</tr></table>' +
            '<![endif]-->';
    }

    function renderBlock(block, options) {
        switch (block.type) {
            case 'heading': return renderHeading(block, options);
            case 'paragraph': return renderParagraph(block, options);
            case 'image': return renderImage(block, options);
            case 'button': return renderButton(block, options);
            case 'divider': return renderDivider(block, options);
            case 'columns': return renderColumns(block, options);
            default: return '';
        }
    }

    function renderBody(blocks, options) {
        return blocks.map(function(b) { return renderBlock(b, options); }).join('\n');
    }

    function generateScrollTriggerScript() {
        return `
<script type="text/javascript">
(function() {
    if (!('IntersectionObserver' in window)) {
        var animated = document.querySelectorAll('[data-animation-type]');
        for (var i = 0; i < animated.length; i++) {
            var el = animated[i];
            var type = el.getAttribute('data-animation-type');
            var duration = el.getAttribute('data-animation-duration') || 500;
            var delay = el.getAttribute('data-animation-delay') || 0;
            el.style.opacity = '1';
            el.style.animation = type + ' ' + duration + 'ms ease ' + delay + 'ms forwards';
        }
        return;
    }

    var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                var el = entry.target;
                var type = el.getAttribute('data-animation-type');
                var duration = el.getAttribute('data-animation-duration') || 500;
                var delay = el.getAttribute('data-animation-delay') || 0;
                el.style.opacity = '1';
                el.style.animation = type + ' ' + duration + 'ms ease ' + delay + 'ms forwards';
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.1 });

    var animated = document.querySelectorAll('[data-animation-type]');
    for (var i = 0; i < animated.length; i++) {
        observer.observe(animated[i]);
    }
})();
</script>`;
    }

    function renderFullHtml(blocks, options) {
        options = options || {};
        var animOptions = {
            includeAnimations: options.includeAnimations || false,
            scrollTrigger: options.scrollTrigger || false
        };
        var bodyContent = renderBody(blocks, animOptions);
        var bgColor = options.backgroundColor || '#f3f4f6';
        var contentBgColor = options.contentBgColor || '#ffffff';
        var title = options.title || '邮件模板';
        var year = new Date().getFullYear();

        var animationStyles = '';
        if (options.includeAnimations || options.scrollTrigger) {
            animationStyles = generateAnimationStyles(blocks);
        }

        var scrollScript = '';
        if (options.scrollTrigger) {
            scrollScript = generateScrollTriggerScript();
        }

        return '<!DOCTYPE html>\n' +
'<html lang="zh-CN" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">\n' +
'<head>\n' +
'    <meta charset="UTF-8">\n' +
'    <meta http-equiv="X-UA-Compatible" content="IE=edge">\n' +
'    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
'    <meta name="format-detection" content="telephone=no">\n' +
'    <meta name="format-detection" content="date=no">\n' +
'    <meta name="format-detection" content="address=no">\n' +
'    <meta name="format-detection" content="email=no">\n' +
'    <title>' + title + '</title>\n' +
'    <!--[if mso]>\n' +
'    <xml>\n' +
'        <o:OfficeDocumentSettings>\n' +
'            <o:AllowPNG/>\n' +
'            <o:PixelsPerInch>96</o:PixelsPerInch>\n' +
'        </o:OfficeDocumentSettings>\n' +
'    </xml>\n' +
'    <![endif]-->\n' +
'    <style type="text/css">\n' +
'        body { margin: 0 !important; padding: 0 !important; -webkit-text-size-adjust: 100% !important; -ms-text-size-adjust: 100% !important; -webkit-font-smoothing: antialiased !important; }\n' +
'        img { border: 0 !important; outline: none !important; text-decoration: none !important; display: block; }\n' +
'        table { border-collapse: collapse !important; mso-table-lspace: 0pt !important; mso-table-rspace: 0pt !important; }\n' +
'        .ExternalClass, .ExternalClass p, .ExternalClass span, .ExternalClass font, .ExternalClass td, .ExternalClass div { line-height: 100%; }\n' +
'        .yshortcuts a { border-bottom: none !important; }\n' +
'        @media only screen and (max-width: 600px) {\n' +
'            .mj-column-per-100 { width: 100% !important; max-width: 100% !important; }\n' +
'            table[class="mj-column-per-100"] { width: 100% !important; }\n' +
'        }\n' +
        (animationStyles ? '        ' + animationStyles.replace(/\n/g, '\n        ') + '\n' : '') +
'    </style>\n' +
'</head>\n' +
'<body bgcolor="' + bgColor + '" style="margin:0;padding:0;background-color:' + bgColor + ';">\n' +
'    <table border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="' + bgColor + '" style="background-color:' + bgColor + ';">\n' +
'        <tr>\n' +
'            <td align="center" style="padding:20px 0;">\n' +
'                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;">\n' +
'                    <tr>\n' +
'                        <td align="center" style="padding:0 10px;">\n' +
'                            <table border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="' + contentBgColor + '" style="background-color:' + contentBgColor + ';border-radius:8px;overflow:hidden;">\n' +
                                bodyContent + '\n' +
'                            </table>\n' +
'                        </td>\n' +
'                    </tr>\n' +
'                </table>\n' +
'                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;">\n' +
'                    <tr>\n' +
'                        <td align="center" style="padding:20px 10px;font-size:12px;color:#9ca3af;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;">\n' +
'                            &copy; ' + year + ' 邮件模板 &nbsp;|&nbsp; 由邮件模板编辑器生成\n' +
'                        </td>\n' +
'                    </tr>\n' +
'                </table>\n' +
'            </td>\n' +
'        </tr>\n' +
'    </table>\n' +
    scrollScript +
'</body>\n' +
'</html>';
    }

    function renderEditorBlock(block) {
        var d = block.data;
        switch (block.type) {
            case 'heading': {
                var tag = 'h' + (d.level || 1);
                return '<' + tag + ' style="margin:0;font-size:' + (d.fontSize || 28) + 'px;color:' + d.color + ';font-weight:' + d.fontWeight + ';text-align:' + d.align + ';line-height:1.3;">' + escapeHtml(d.text) + '</' + tag + '>';
            }
            case 'paragraph': {
                return '<p style="margin:0;font-size:' + (d.fontSize || 14) + 'px;line-height:' + d.lineHeight + ';color:' + d.color + ';text-align:' + d.align + ';">' + escapeHtml(d.text).replace(/\n/g, '<br>') + '</p>';
            }
            case 'image': {
                var imgHtml = '<img src="' + escapeHtml(d.src) + '" alt="' + escapeHtml(d.alt || '') + '" style="display:block;max-width:100%;width:' + d.width + '%;height:auto;" />';
                if (d.href) {
                    imgHtml = '<a href="' + escapeHtml(d.href) + '" target="_blank" style="text-decoration:none;">' + imgHtml + '</a>';
                }
                return '<div style="text-align:' + d.align + ';">' + imgHtml + '</div>';
            }
            case 'button': {
                return '<div style="text-align:' + d.align + ';"><span style="display:inline-block;padding:' + d.paddingVertical + 'px ' + d.paddingHorizontal + 'px;background:' + d.backgroundColor + ';color:' + d.color + ';text-decoration:none;font-size:' + d.fontSize + 'px;font-weight:' + d.fontWeight + ';border-radius:' + d.borderRadius + 'px;">' + escapeHtml(d.text) + '</span></div>';
            }
            case 'divider': {
                return '<div style="text-align:center;"><div style="display:inline-block;width:' + d.width + '%;border-top:' + d.thickness + 'px ' + d.style + ' ' + d.color + ';"></div></div>';
            }
            case 'columns': {
                var cols = d.columns || 2;
                var colsHtml = '';
                for (var i = 0; i < cols; i++) {
                    var child = d.children[i];
                    var inner = '';
                    if (child) {
                        inner = renderEditorBlock(child);
                    } else {
                        inner = '<p style="color:#9ca3af;text-align:center;">空栏</p>';
                    }
                    colsHtml += '<div class="mj-column" data-col-index="' + i + '">' + inner + '</div>';
                }
                return '<div class="mj-column-wrapper">' + colsHtml + '</div>';
            }
            default:
                return '';
        }
    }

    return {
        renderFullHtml: renderFullHtml,
        renderBody: renderBody,
        renderBlock: renderBlock,
        renderEditorBlock: renderEditorBlock
    };
})();
