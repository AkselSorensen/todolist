import type { TravelCategory } from './travel'

export const japan2027Ideas = [
  [1, 'city', 'Tokyo', 'Tokyo', 'Jours 1 à 4. Première base du voyage. Garder le jour d’arrivée léger, avec une balade près de l’hébergement.'],
  [2, 'visit', 'Temple Sensō-ji et quartier d’Asakusa', 'Tokyo', 'Visiter le temple le matin et continuer à pied vers la rivière Sumida.'],
  [3, 'visit', 'Sanctuaire Meiji-jingū et Harajuku', 'Tokyo', 'Commencer par le sanctuaire et sa forêt, puis flâner à Harajuku.'],
  [3, 'activity', 'Traverser Shibuya et retrouver Hachikō', 'Tokyo', 'Passer par le célèbre carrefour en fin d’après-midi et dîner dans le quartier.'],
  [4, 'park', 'Jardin national de Shinjuku Gyoen', 'Tokyo', 'Prévoir une promenade tranquille dans les jardins, puis du temps libre à Shinjuku.'],
  [5, 'destination', 'Escale à Hakone', 'Hakone', 'Quitter Tokyo pour une nuit à Hakone avant de rejoindre Kyoto. Garder le programme souple selon la météo.'],
  [5, 'park', 'Parc national de Fuji-Hakone-Izu', 'Hakone', 'Se promener près du lac Ashi si le ciel est dégagé. La vue sur le mont Fuji dépend de la météo.'],
  [5, 'activity', 'Nuit en ryokan avec onsen', 'Hakone', 'Chercher un hébergement avec bain sur place pour profiter de la soirée sans déplacement supplémentaire.'],
  [6, 'city', 'Kyoto', 'Kyoto', 'Jours 6 à 9. Arriver depuis Hakone via Odawara et garder Kyoto comme base pour l’excursion à Nara.'],
  [6, 'visit', 'Balade dans Gion', 'Kyoto', 'Après le trajet, se promener dans les rues publiques de Gion et autour du sanctuaire Yasaka.'],
  [7, 'visit', 'Les torii de Fushimi Inari', 'Kyoto', 'Partir tôt et choisir la longueur de la marche sur la colline selon l’énergie du jour.'],
  [7, 'activity', 'Déguster du thé japonais', 'Kyoto', 'Garder l’après-midi libre pour un salon de thé ou une initiation au matcha.'],
  [8, 'visit', 'Arashiyama et le temple Tenryū-ji', 'Kyoto', 'Commencer par la bambouseraie, puis découvrir le jardin de Tenryū-ji et le pont Togetsukyō.'],
  [9, 'city', 'Nara', 'Nara', 'Faire l’aller-retour depuis Kyoto dans la journée.'],
  [9, 'park', 'Parc de Nara', 'Nara', 'Se balader entre les jardins, les temples et les cerfs en liberté.'],
  [9, 'visit', 'Temple Tōdai-ji et son Grand Bouddha', 'Nara', 'Visiter le grand hall pendant l’excursion au parc.'],
  [10, 'city', 'Osaka', 'Osaka', 'Jours 10 à 12. Dernière base du voyage, avec une journée pour Universal Studios Japan.'],
  [10, 'activity', 'Soirée street food à Dōtonbori', 'Osaka', 'Goûter des takoyaki et de l’okonomiyaki, puis se promener le long du canal.'],
  [11, 'park', 'Universal Studios Japan et Super Nintendo World', 'Osaka', 'Prévoir une journée entière. Vérifier les billets et les modalités d’accès à la zone avant de réserver.'],
  [12, 'park', 'Parc du château d’Osaka', 'Osaka', 'Balade de fin de séjour si l’horaire du vol le permet.'],
] as const satisfies readonly (readonly [number, TravelCategory, string, string, string])[]
