#!/usr/bin/env node
import { writeFile } from 'node:fs/promises'
import { green } from 'tiny-chalk'
import wdk from 'wikibase-sdk/wikidata.org'
import { uniq, sortPropertiesByNumericId, getComponentWikidataPropertiesIds } from '#scripts/utils'
import { activeLanguages } from '#assets/active_languages'

const { getManyEntities } = wdk

const serverProperties = await getComponentWikidataPropertiesIds('server')
const clientProperties = await getComponentWikidataPropertiesIds('client')
const properties = uniq(serverProperties.concat(clientProperties)).sort(sortPropertiesByNumericId)

const activeLanguagesAndMultilanguage = [ 'mul', ...activeLanguages ]

const urls = getManyEntities({ ids: properties, languages: activeLanguagesAndMultilanguage, props: 'labels' })

const labelPerLanguage = {}
activeLanguagesAndMultilanguage.forEach(lang => labelPerLanguage[lang] = {})

async function getData () {
  const allProperties = {}
  for (const url of urls) {
    const { entities } = await fetch(url).then(res => res.json())
    Object.assign(allProperties, entities)
  }
  return allProperties
}

function prepareForSave (allProperties) {
  for (const propertyId in allProperties) {
    const { labels } = allProperties[propertyId]
    for (const lang of activeLanguagesAndMultilanguage) {
      const label = labels[lang] != null ? labels[lang].value : null
      labelPerLanguage[lang][propertyId] = label
    }
  }
}

async function saveTranslationFiles () {
  await Promise.all(activeLanguagesAndMultilanguage.map(async lang => {
    const data = labelPerLanguage[lang]
    await writeFile(`src/wikidata/${lang}.json`, JSON.stringify(data, null, 2) + '\n')
    console.log(green(`fetched: wikidata - ${lang}`))
  }))
}

const allProperties = await getData()
prepareForSave(allProperties)
await saveTranslationFiles()
