<?php

namespace App\Support;

use DOMDocument;
use DOMElement;
use DOMNode;

/**
 * Safe HTML sanitizer & excerpt helper for migrated legacy articles (e.g., Voyager HTML).
 * Uses DOMDocument allowlisting to strip scripts, event handlers, noisy inline styles,
 * and dangerous URL schemes before rendering article body HTML in Blade.
 */
class HtmlSanitizer
{
    private const ALLOWED_TAGS = [
        'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li', 'blockquote',
        'a', 'img', 'figure', 'figcaption', 'hr',
        'table', 'thead', 'tbody', 'tr', 'th', 'td',
        'div', 'span',
    ];

    private const DROP_CONTENT_TAGS = [
        'script', 'style', 'iframe', 'object', 'embed',
        'applet', 'form', 'input', 'button', 'textarea', 'select', 'meta', 'link',
    ];

    public static function cleanArticleBody(?string $raw): string
    {
        $raw = (string) ($raw ?? '');
        if (trim($raw) === '') {
            return '';
        }

        // Plain-text articles (no HTML tags) get safe paragraph formatting
        if ($raw === strip_tags($raw)) {
            $paragraphs = preg_split("/\r\n\r\n|\n\n|\r\r/", trim($raw)) ?: [];
            return implode("\n", array_map(
                fn (string $p) => '<p>' . nl2br(e(trim($p)), false) . '</p>',
                array_filter($paragraphs, fn (string $p) => trim($p) !== '')
            ));
        }

        if (!class_exists(DOMDocument::class)) {
            return nl2br(e(html_entity_decode(strip_tags($raw), ENT_QUOTES | ENT_HTML5, 'UTF-8')), false);
        }

        $previousUseErrors = libxml_use_internal_errors(true);
        $doc = new DOMDocument('1.0', 'UTF-8');
        $wrapped = '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>' . $raw . '</body></html>';
        $doc->loadHTML(mb_convert_encoding($wrapped, 'HTML-ENTITIES', 'UTF-8'), LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
        libxml_clear_errors();
        libxml_use_internal_errors($previousUseErrors);

        $body = $doc->getElementsByTagName('body')->item(0);
        if (!$body) {
            return nl2br(e(strip_tags($raw)), false);
        }

        self::sanitizeChildren($body);

        $html = '';
        foreach ($body->childNodes as $child) {
            $html .= $doc->saveHTML($child);
        }

        // Collapse empty wrapper tags left behind by ad containers in legacy dumps
        $html = preg_replace('/<(div|p|span)>\s*(?:&nbsp;|\s)*<\/\1>/iu', '', $html) ?? $html;

        return trim($html);
    }

    public static function excerpt(?string $raw, int $limit = 180): string
    {
        $text = html_entity_decode(strip_tags((string) ($raw ?? '')), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = trim(preg_replace('/\s+/u', ' ', $text) ?? '');
        if ($text === '') {
            return '';
        }
        return mb_strimwidth($text, 0, $limit, '…', 'UTF-8');
    }

    public static function isSafeUrl(?string $url): bool
    {
        if (!$url) {
            return false;
        }
        $trimmed = trim($url);
        if ($trimmed === '' || str_starts_with($trimmed, '#')) {
            return true;
        }
        if (str_starts_with($trimmed, '/') && !str_starts_with($trimmed, '//')) {
            return true;
        }
        $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));
        return in_array($scheme, ['http', 'https'], true);
    }

    private static function sanitizeChildren(DOMNode $parent): void
    {
        $children = [];
        foreach ($parent->childNodes as $child) {
            $children[] = $child;
        }

        foreach ($children as $child) {
            if (!($child instanceof DOMElement)) {
                continue;
            }

            $tag = strtolower($child->tagName);

            // Drop legacy embedded ad wrappers completely
            $classAttr = strtolower($child->getAttribute('class'));
            if (str_contains($classAttr, 'okam-ad') || str_contains($classAttr, 'advertisement')) {
                $parent->removeChild($child);
                continue;
            }

            if (in_array($tag, self::DROP_CONTENT_TAGS, true)) {
                $parent->removeChild($child);
                continue;
            }

            if (!in_array($tag, self::ALLOWED_TAGS, true)) {
                // Unwrap unknown tag, keep safe text/children
                self::sanitizeChildren($child);
                while ($child->firstChild) {
                    $parent->insertBefore($child->firstChild, $child);
                }
                $parent->removeChild($child);
                continue;
            }

            // Strip all attributes except safe allowlist
            $keepAttrs = match ($tag) {
                'a' => ['href', 'title'],
                'img' => ['src', 'alt', 'title'],
                default => [],
            };

            $toRemove = [];
            foreach ($child->attributes as $attr) {
                $name = strtolower($attr->nodeName);
                if (!in_array($name, $keepAttrs, true)) {
                    $toRemove[] = $attr->nodeName;
                }
            }
            foreach ($toRemove as $name) {
                $child->removeAttribute($name);
            }

            if ($tag === 'a') {
                $href = $child->getAttribute('href');
                if (!self::isSafeUrl($href)) {
                    $child->removeAttribute('href');
                } elseif (str_starts_with(strtolower($href), 'http')) {
                    $child->setAttribute('target', '_blank');
                    $child->setAttribute('rel', 'noopener noreferrer');
                }
            }

            if ($tag === 'img') {
                $src = $child->getAttribute('src');
                if (!self::isSafeUrl($src) || $src === '') {
                    $parent->removeChild($child);
                    continue;
                }
                $child->setAttribute('class', 'img-fluid my-3 rounded');
                $child->setAttribute('loading', 'lazy');
            }

            self::sanitizeChildren($child);
        }
    }
}
