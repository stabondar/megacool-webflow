import { localeOf, localize } from '@utils/Locale.js'

// Webflow can't nest an anchor in some components, so the div is swapped for an <a> at runtime
export default class LinkTransform
{
    constructor(instance, app, main)
    {
        this.instance = instance
        this.app = app
        this.main = main

        this.destroyed = false

        this.link = this.resolve(this.instance.getAttribute('data-link'))

        this.init()
        this.app.on('destroy', () => this.destroy())
    }

    // Webflow localizes real hrefs but not custom attributes, so data-link stays on the English path
    resolve(link)
    {
        if (!link?.startsWith('/') || link.startsWith('//') || localeOf(link) !== 'en') return link

        return localize(link)
    }

    init()
    {
        if (this.destroyed) return

        if (!this.link) return
        if (this.instance.tagName === 'A')
        {
            this.instance.setAttribute('href', this.link)
            return
        }

        const parent = this.instance.parentNode
        if (!parent) return

        const anchor = document.createElement('a')

        for (const attr of [...this.instance.attributes])
        {
            anchor.setAttribute(attr.name, attr.value)
        }
        anchor.setAttribute('href', this.link)

        anchor.append(...this.instance.childNodes)

        parent.replaceChild(anchor, this.instance)

        this.instance = anchor
    }

    destroy()
    {
        if (this.destroyed) return

        this.destroyed = true
    }
}
