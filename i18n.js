/* Lendly translations: English, French and Arabic. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LendlyI18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LANGS = {
    en: { name: 'English', dir: 'ltr', locale: 'en-GB' },
    fr: { name: 'Français', dir: 'ltr', locale: 'fr-FR' },
    ar: { name: 'العربية', dir: 'rtl', locale: 'ar-DZ' }
  };

  var STRINGS = {
    en: {
      pageTitle: 'Lendly: remember who has your things',
      tagline: 'Remember who has your things',
      skipLink: 'Skip to content', sections: 'Sections', language: 'Language', toggleTheme: 'Switch light or dark', settings: 'Settings',
      close: 'Close', cancel: 'Cancel', undo: 'Undo', undone: 'Undone', save: 'Save', saveFailed: 'Could not save on this device',
      edit: 'Edit', delete: 'Delete', open: 'Open', back: 'Who has what', tabNow: 'Now', tabPeople: 'People', tabStats: 'History',
      newItem: 'Lend or borrow',

      welcomeTitle: 'Never wonder who has your drill again',
      welcomeHint: 'Note what you lend and borrow, things or money, in a few seconds. Lendly keeps track of who has what, tells you when something is due, and writes a kind reminder for you.',
      pitch1: 'Who has what, with what is late or due soon at the top',
      pitch2: 'Money lent or borrowed, paid back bit by bit, with a balance per person',
      pitch3: 'A polite reminder in three tones, ready to send on any messaging app',
      pitch4: 'Due dates in your calendar, and a history of what came back on time',
      addFirst: 'Note the first one', trySample: 'Try with examples',
      privacyNote: 'Everything stays on this device. No account, no contacts access, no tracking.',
      sampleLoaded: 'Examples added',

      homeTitle: 'Who has what', openN: { one: '1 open loan', other: '{n} open loans' },
      outWithOthers: 'Out with others', withYou: 'With you', thingsN: { one: '1 thing', other: '{n} things' },
      owedToYou: '{amount} owed to you', youOweAmount: 'You owe {amount}',
      overdueN: { one: '1 late', other: '{n} late' }, dueSoonN: { one: '1 due soon', other: '{n} due soon' },
      search: 'Search', searchPh: 'Search a thing, a name or a note', filter: 'Show',
      filter_all: 'All', filter_out: 'Lent', filter_in: 'Borrowed', filter_money: 'Money',
      group_now: 'Needs a nudge', group_soon: 'Due soon', group_later: 'Later', group_undated: 'No return date',
      noMatch: 'Nothing matches.', allBack: 'Everything is back where it belongs.', recentlyBack: 'Recently back', seeHistory: 'See the full history',
      lentTo: 'Lent to {name}', borrowedFrom: 'Borrowed from {name}', backOn: 'back {date}',
      agoToday: 'today', agoN: { one: '1 day ago', other: '{n} days ago' },
      backOf: '{paid} of {amount} paid back', nothingBack: 'Nothing paid back yet',
      lateN: { one: '1 day late', other: '{n} days late' }, dueToday: 'Due today', dueTomorrow: 'Due tomorrow',
      dueInN: { one: 'In 1 day', other: 'In {n} days' }, returnedPill: 'Back', noDate: 'No date',
      addPayment: 'Add repayment', addPaymentFor: 'Add a repayment on {what} with {name}',
      markBack: 'It’s back', markBackFor: '{what} is back from {name}', markGivenBack: 'I gave it back', markGivenBackFor: 'I gave {what} back to {name}',
      remind: 'Remind', remindFor: 'Remind {name} about {what}', message: 'Message', messageFor: 'Message {name} about {what}',

      moneyTitle: '{amount} in cash', whoOut: 'Lent to', whoIn: 'Borrowed from', leftOf: 'left of {amount}',
      line_backOnTime: 'Came back on time, after {days}.', line_backLate: 'Came back {late} late.', line_back: 'Came back after {days}.',
      line_overdueOut: '{late} late. A friendly nudge to {name} usually does it.', line_overdueIn: '{late} late. Give it back or ask {name} for more time.',
      line_todayOut: '{name} said today.', line_todayIn: 'You said you would give it back to {name} today.',
      line_noDateOut: 'With {name} for {days}, with no date agreed.', line_noDateIn: 'With you for {days}, with no date agreed with {name}.',
      line_dueOut: '{name} said {date}, in {left}.', line_dueIn: 'You said {date}, in {left}.',
      markRepaid: 'Paid back in full', markPaidBack: 'I paid it all back', moreTime: 'More time', setDate: 'Set a date', reopen: 'Not back after all',
      details: 'Details', lentOnLabel: 'Lent on', borrowedOnLabel: 'Borrowed on', dueLabel: 'Back by', returnedLabel: 'Came back', timeOut: 'Time out', category: 'Kind of thing',
      remindersLabel: 'Reminders', remindersN: { one: '1, on {date}', other: '{n}, the last on {date}' }, movedN: { one: 'moved once', other: 'moved {n} times' },
      daysN: { one: '1 day', other: '{n} days' }, daysShort: { one: '1 day', other: '{n} days' },
      timeline: 'Timeline', ev_lent: 'Lent to {name}', ev_borrowed: 'Borrowed from {name}', ev_reminded: 'Reminder sent', ev_messaged: 'Message sent',
      ev_paidYou: 'Paid back {amount}', ev_youPaid: 'You paid back {amount}', ev_settled: 'All paid back', ev_back: 'Came back',
      removePayment: 'Remove repayment', deleteItem: 'Delete', deleteQ: 'Delete {what}?', deleteHint: 'Its whole history goes too. You can undo straight after.', deleted: '{what} deleted',

      peopleTitle: 'People', peopleN: { one: '1 person', other: '{n} people' },
      hasYoursN: { one: 'has 1 of yours', other: 'has {n} of yours' }, youHaveTheirsN: { one: 'you have 1 of theirs', other: 'you have {n} of theirs' },
      owesYou: 'owes you {amount}', youOwe: 'you owe {amount}', allSquare: 'All square', onTimeRate: 'Gives back on time {pct} of the time',
      allPeople: 'All people', lendTo: 'Lend to {name}', remindAll: 'Remind about everything', rename: 'Rename',
      tileHasYours: 'Has of yours', tileYouHave: 'You have of theirs', tileOnTime: 'Back on time', tileAvg: 'Usually keeps things',
      openNow: 'Open now', pastLoans: 'Past loans',

      statsTitle: 'History', exportICS: 'Due dates to calendar', exportCSV: 'Export CSV',
      tileLent: 'Lent in all', tileBorrowed: 'Borrowed in all', tileBackOnTime: 'Came back on time', tileAvgOut: 'Average time out',
      longestLine: 'Out the longest: {what} with {name}, for {days}.', moneyLentTitle: 'Money you lent', backOfLent: 'paid back of {amount} lent',
      monthsChart: 'Lent and back, month by month', lentLabel: 'Lent', backLabel: 'Back', catsTitle: 'What you lend most',
      historyTitle: 'Everything that came back', noHistory: 'Nothing has come back yet.', onTime: 'On time', lateBy: '{late} late',

      newItemTitle: 'Lend or borrow', editItemTitle: 'Edit', dir_out: 'I lent', dir_in: 'I borrowed', kind_thing: 'A thing', kind_money: 'Money',
      whatLabel: 'What', whatPh: 'A drill, a book, a tent…', amountLabel: 'Amount', currency: 'Currency',
      toWhom: 'To whom', fromWhom: 'From whom', personPh: 'A name', backBy: 'Back by',
      quickDue_3: '3 days', quickDue_7: '1 week', quickDue_14: '2 weeks', quickDue_30: '1 month',
      guessed: '(guessed)', notes: 'Notes', notesPh: 'Its condition, what was agreed, anything to remember',
      cat_book: 'Book', cat_tool: 'Tool', cat_game: 'Game', cat_tech: 'Tech', cat_clothes: 'Clothes', cat_kitchen: 'Kitchen', cat_sport: 'Sport',
      cat_camping: 'Camping', cat_baby: 'Baby', cat_car: 'Car', cat_music: 'Music', cat_other: 'Other',
      stillHasN: { one: '{name} still has 1 of your things.', other: '{name} still has {n} of your things.' },
      stillOverdueN: { one: '1 is late.', other: '{n} are late.' },
      addItem: 'Save', needDir: 'Choose lent or borrowed', needKind: 'Choose a thing or money', needPerson: 'Add a name', needTitle: 'Say what it is',
      needAmount: 'Enter an amount above zero', belowPaid: 'That is less than what was already paid back', badDate: 'Pick a valid date',
      dateFuture: 'That date has not come yet', dueBeforeDate: 'Pick a date after the loan', beforeLent: 'That is before the loan',
      addedOut: '{what} lent to {name}', addedIn: '{what} borrowed from {name}', itemSaved: 'Changes saved',

      payTitleOut: 'Repayment from {name}', payTitleIn: 'Repayment to {name}', leftToPay: '{amount} left to pay back.',
      allOfIt: 'All of it: {amount}', halfOfIt: 'Half: {amount}', dateLabel: 'Date', payNotePh: 'Optional, like: by bank transfer', savePayment: 'Save repayment',
      badAmount: 'Enter an amount above zero', noItem: 'This loan no longer exists',
      tooMuch: 'Only {amount} is left', paymentSaved: '{amount} repayment saved', paymentRemoved: 'Repayment removed',
      settledOut: '{name} paid it all back', settledIn: 'All paid back to {name}', restAsPayment: 'The {amount} left is saved as one last repayment.',
      backToast: '{what} is back from {name}', givenBackToast: '{what} given back to {name}', reopened: 'Open again',
      wasDue: 'It was due on {date}.', plus_3: '+3 days', plus_7: '+1 week', plus_14: '+2 weeks', plus_30: '+1 month',
      clearDate: 'Remove the date', dateCleared: 'Date removed', newDate: 'Now due on {date}',
      moreTimeTitle: 'More time for {what}', setDateTitle: 'A return date for {what}',

      remindTitle: 'Reminder for {name}', messageTitle: 'Message to {name}', messageLabel: 'Message',
      tone_gentle: 'Gentle', tone_friendly: 'Friendly', tone_firm: 'Firm', tone_returning: 'It’s coming back', tone_moreTime: 'Ask for more time',
      remindHint: 'Edit it if you like, then share it on any app or copy it. Nothing is sent by Lendly itself.',
      copy: 'Copy', share: 'Share', msgCopied: 'Copied, ready to paste', msgShared: 'Reminder noted',
      msg_gentle_thing: 'Hi {name}, hope all is well! Just a small reminder that you still have something of mine: {what}.{dueLine} No rush, whenever it suits you.',
      msg_friendly_thing: 'Hi {name}! When you get a chance, could you bring back what I lent you on {since}: {what}?{dueLine} Thanks a lot!',
      msg_firm_thing: 'Hi {name}, I need back what I lent you on {since}: {what}.{dueLine} Could you return it this week, please?',
      msg_gentle_money: 'Hi {name}, hope all is well! Just a gentle reminder about the {left} from {since}.{paidLine}{dueLine} No pressure, whenever you can.',
      msg_friendly_money: 'Hi {name}! A small reminder about the {left} I lent you on {since}.{paidLine}{dueLine} Thanks!',
      msg_firm_money: 'Hi {name}, I need the {left} I lent you on {since} back now.{paidLine}{dueLine} Could you pay it back this week, please?',
      msg_returning_thing: 'Hi {name}, I’ll bring back what you lent me very soon ({what}). Thanks so much!',
      msg_moreTime_thing: 'Hi {name}, thanks again for the loan ({what}). Would it be OK if I kept it a few more days?',
      msg_returning_money: 'Hi {name}, I’ll pay you back the {left} very soon. Thanks so much for helping me out!',
      msg_moreTime_money: 'Hi {name}, thanks again for the {amount}. Would it be OK if I paid you back a little later than planned?',
      msg_all: 'Hi {name}, hope all is well! Here is what I lent you that is still with you:\n{list}\nWhenever you can, thanks a lot!',
      dueLinePast: 'We had said {due}.', dueLineFuture: 'We said {due}, if that still works for you.', paidLine: 'Thanks for the {paid} already paid back.',
      sinceDate: 'since {date}', dueDate: 'due {date}',

      nameLabel: 'Name', renameTitle: 'Rename {name}', renameHint: 'Changes the name on every loan with this person. Use it to fix a typo or join two spellings.', renamed: 'Now called {name}',

      theme: 'Look', theme_system: 'Like my device', theme_light: 'Light', theme_dark: 'Dark',
      mainCurrency: 'Main currency', currencyHint: 'Used for new money loans.',
      soonLabel: 'Due soon means within', soonHint: 'Loans due this close move to "Due soon".',
      dataTitle: 'Your data', exportData: 'Save a backup', importData: 'Restore a backup', importDone: 'Backup restored', importBad: 'This file is not a Lendly backup',
      eraseAll: 'Erase everything', eraseQ: 'Erase every loan and its history?', eraseHint: 'Save a backup first if you are not sure. You can undo straight after.', erased: 'Everything erased',
      noDueDates: 'No open loan has a return date yet', icsDone: { one: '1 due date ready for your calendar', other: '{n} due dates ready for your calendar' },
      icsOut: '{name} gives back: {what}', icsIn: 'Give back to {name}: {what}',
      keysHint: 'Keys: N new, H now, P people, S history, / search, Z undo, Esc closes a window'
    },

    fr: {
      pageTitle: 'Lendly : sachez qui a vos affaires',
      tagline: 'Sachez qui a vos affaires',
      skipLink: 'Aller au contenu', sections: 'Sections', language: 'Langue', toggleTheme: 'Mode clair ou sombre', settings: 'Réglages',
      close: 'Fermer', cancel: 'Annuler', undo: 'Annuler', undone: 'Annulé', save: 'Enregistrer', saveFailed: 'Impossible d’enregistrer sur cet appareil',
      edit: 'Modifier', delete: 'Supprimer', open: 'Ouvrir', back: 'Qui a quoi', tabNow: 'En cours', tabPeople: 'Personnes', tabStats: 'Historique',
      newItem: 'Prêter ou emprunter',

      welcomeTitle: 'Ne cherchez plus jamais qui a votre perceuse',
      welcomeHint: 'Notez en quelques secondes ce que vous prêtez et empruntez, objets ou argent. Lendly retient qui a quoi, vous dit quand c’est à rendre et rédige pour vous un rappel aimable.',
      pitch1: 'Qui a quoi, avec en haut ce qui est en retard ou bientôt à rendre',
      pitch2: 'L’argent prêté ou emprunté, remboursé petit à petit, avec le solde par personne',
      pitch3: 'Un rappel poli en trois tons, prêt à envoyer sur n’importe quelle messagerie',
      pitch4: 'Les dates de retour dans votre agenda, et l’historique de ce qui est revenu à temps',
      addFirst: 'Noter le premier', trySample: 'Essayer avec des exemples',
      privacyNote: 'Tout reste sur cet appareil. Pas de compte, pas d’accès aux contacts, aucun pistage.',
      sampleLoaded: 'Exemples ajoutés',

      homeTitle: 'Qui a quoi', openN: { one: '{n} prêt en cours', other: '{n} prêts en cours' },
      outWithOthers: 'Chez les autres', withYou: 'Chez vous', thingsN: { one: '{n} objet', other: '{n} objets' },
      owedToYou: 'on vous doit {amount}', youOweAmount: 'Vous devez {amount}',
      overdueN: { one: '{n} en retard', other: '{n} en retard' }, dueSoonN: { one: '{n} bientôt à rendre', other: '{n} bientôt à rendre' },
      search: 'Rechercher', searchPh: 'Un objet, un nom ou une note', filter: 'Afficher',
      filter_all: 'Tout', filter_out: 'Prêtés', filter_in: 'Empruntés', filter_money: 'Argent',
      group_now: 'À relancer', group_soon: 'Bientôt à rendre', group_later: 'Plus tard', group_undated: 'Sans date de retour',
      noMatch: 'Aucun résultat.', allBack: 'Tout est revenu à sa place.', recentlyBack: 'Revenus récemment', seeHistory: 'Voir tout l’historique',
      lentTo: 'Prêté à {name}', borrowedFrom: 'Emprunté à {name}', backOn: 'rendu le {date}',
      agoToday: 'aujourd’hui', agoN: { one: 'il y a {n} jour', other: 'il y a {n} jours' },
      backOf: '{paid} remboursés sur {amount}', nothingBack: 'Rien de remboursé pour l’instant',
      lateN: { one: '{n} jour de retard', other: '{n} jours de retard' }, dueToday: 'À rendre aujourd’hui', dueTomorrow: 'À rendre demain',
      dueInN: { one: 'Dans {n} jour', other: 'Dans {n} jours' }, returnedPill: 'Rendu', noDate: 'Sans date',
      addPayment: 'Ajouter un remboursement', addPaymentFor: 'Ajouter un remboursement sur {what} avec {name}',
      markBack: 'C’est rendu', markBackFor: '{name} a rendu {what}', markGivenBack: 'Je l’ai rendu', markGivenBackFor: 'J’ai rendu {what} à {name}',
      remind: 'Relancer', remindFor: 'Relancer {name} pour {what}', message: 'Message', messageFor: 'Écrire à {name} au sujet de {what}',

      moneyTitle: '{amount} en argent', whoOut: 'Prêté à', whoIn: 'Emprunté à', leftOf: 'restants sur {amount}',
      line_backOnTime: 'Rendu à temps, au bout de {days}.', line_backLate: 'Rendu avec {late} de retard.', line_back: 'Rendu au bout de {days}.',
      line_overdueOut: '{late} de retard. Un petit rappel à {name} suffit souvent.', line_overdueIn: '{late} de retard. Rendez-le ou demandez plus de temps à {name}.',
      line_todayOut: '{name} a dit aujourd’hui.', line_todayIn: 'Vous avez dit que vous le rendriez à {name} aujourd’hui.',
      line_noDateOut: 'Chez {name} depuis {days}, sans date convenue.', line_noDateIn: 'Chez vous depuis {days}, sans date convenue avec {name}.',
      line_dueOut: '{name} a dit le {date}, dans {left}.', line_dueIn: 'Vous avez dit le {date}, dans {left}.',
      markRepaid: 'Tout est remboursé', markPaidBack: 'J’ai tout remboursé', moreTime: 'Plus de temps', setDate: 'Fixer une date', reopen: 'Pas encore rendu',
      details: 'Détails', lentOnLabel: 'Prêté le', borrowedOnLabel: 'Emprunté le', dueLabel: 'À rendre le', returnedLabel: 'Rendu le', timeOut: 'Durée', category: 'Type d’objet',
      remindersLabel: 'Rappels', remindersN: { one: '{n}, le {date}', other: '{n}, le dernier le {date}' }, movedN: { one: 'décalée une fois', other: 'décalée {n} fois' },
      daysN: { one: '{n} jour', other: '{n} jours' }, daysShort: { one: '{n} jour', other: '{n} jours' },
      timeline: 'Chronologie', ev_lent: 'Prêté à {name}', ev_borrowed: 'Emprunté à {name}', ev_reminded: 'Rappel envoyé', ev_messaged: 'Message envoyé',
      ev_paidYou: '{amount} remboursés', ev_youPaid: 'Vous avez remboursé {amount}', ev_settled: 'Tout remboursé', ev_back: 'Rendu',
      removePayment: 'Retirer le remboursement', deleteItem: 'Supprimer', deleteQ: 'Supprimer {what} ?', deleteHint: 'Tout son historique part aussi. Vous pouvez annuler juste après.', deleted: 'Supprimé : {what}',

      peopleTitle: 'Personnes', peopleN: { one: '{n} personne', other: '{n} personnes' },
      hasYoursN: { one: 'a {n} de vos objets', other: 'a {n} de vos objets' }, youHaveTheirsN: { one: 'vous avez {n} de ses objets', other: 'vous avez {n} de ses objets' },
      owesYou: 'vous doit {amount}', youOwe: 'vous lui devez {amount}', allSquare: 'Quittes', onTimeRate: 'Rend à temps {pct} du temps',
      allPeople: 'Toutes les personnes', lendTo: 'Prêter à {name}', remindAll: 'Relancer pour tout', rename: 'Renommer',
      tileHasYours: 'A de vos objets', tileYouHave: 'Vous avez des siens', tileOnTime: 'Rendus à temps', tileAvg: 'Garde en général',
      openNow: 'En cours', pastLoans: 'Prêts passés',

      statsTitle: 'Historique', exportICS: 'Dates vers l’agenda', exportCSV: 'Exporter en CSV',
      tileLent: 'Prêtés en tout', tileBorrowed: 'Empruntés en tout', tileBackOnTime: 'Rendus à temps', tileAvgOut: 'Durée moyenne',
      longestLine: 'Dehors depuis le plus longtemps : {what} chez {name}, depuis {days}.', moneyLentTitle: 'Argent prêté', backOfLent: 'remboursés sur {amount} prêtés',
      monthsChart: 'Prêtés et rendus, mois par mois', lentLabel: 'Prêtés', backLabel: 'Rendus', catsTitle: 'Ce que vous prêtez le plus',
      historyTitle: 'Tout ce qui est revenu', noHistory: 'Rien n’est encore revenu.', onTime: 'À temps', lateBy: '{late} de retard',

      newItemTitle: 'Prêter ou emprunter', editItemTitle: 'Modifier', dir_out: 'J’ai prêté', dir_in: 'J’ai emprunté', kind_thing: 'Un objet', kind_money: 'De l’argent',
      whatLabel: 'Quoi', whatPh: 'Une perceuse, un livre, une tente…', amountLabel: 'Montant', currency: 'Devise',
      toWhom: 'À qui', fromWhom: 'À qui', personPh: 'Un nom', backBy: 'À rendre le',
      quickDue_3: '3 jours', quickDue_7: '1 semaine', quickDue_14: '2 semaines', quickDue_30: '1 mois',
      guessed: '(deviné)', notes: 'Notes', notesPh: 'Son état, ce qui a été convenu, ce qu’il faut retenir',
      cat_book: 'Livre', cat_tool: 'Outil', cat_game: 'Jeu', cat_tech: 'High-tech', cat_clothes: 'Vêtement', cat_kitchen: 'Cuisine', cat_sport: 'Sport',
      cat_camping: 'Camping', cat_baby: 'Bébé', cat_car: 'Voiture', cat_music: 'Musique', cat_other: 'Autre',
      stillHasN: { one: '{name} a encore {n} de vos objets.', other: '{name} a encore {n} de vos objets.' },
      stillOverdueN: { one: '{n} est en retard.', other: '{n} sont en retard.' },
      addItem: 'Enregistrer', needDir: 'Choisissez prêté ou emprunté', needKind: 'Choisissez un objet ou de l’argent', needPerson: 'Ajoutez un nom', needTitle: 'Dites ce que c’est',
      needAmount: 'Entrez un montant supérieur à zéro', belowPaid: 'C’est moins que ce qui a déjà été remboursé', badDate: 'Choisissez une date valide',
      dateFuture: 'Cette date n’est pas encore arrivée', dueBeforeDate: 'Choisissez une date après le prêt', beforeLent: 'C’est avant le prêt',
      addedOut: 'Prêté à {name} : {what}', addedIn: 'Emprunté à {name} : {what}', itemSaved: 'Modifications enregistrées',

      payTitleOut: 'Remboursement de {name}', payTitleIn: 'Remboursement à {name}', leftToPay: 'Il reste {amount} à rembourser.',
      allOfIt: 'Tout : {amount}', halfOfIt: 'La moitié : {amount}', dateLabel: 'Date', payNotePh: 'Facultatif, ex. : par virement', savePayment: 'Enregistrer',
      badAmount: 'Saisissez un montant supérieur à zéro', noItem: 'Ce prêt n’existe plus',
      tooMuch: 'Il ne reste que {amount}', paymentSaved: 'Remboursement de {amount} enregistré', paymentRemoved: 'Remboursement retiré',
      settledOut: '{name} a tout remboursé', settledIn: 'Tout est remboursé à {name}', restAsPayment: 'Les {amount} restants sont enregistrés comme dernier remboursement.',
      backToast: '{name} a rendu {what}', givenBackToast: 'Rendu à {name} : {what}', reopened: 'De nouveau en cours',
      wasDue: 'C’était à rendre le {date}.', plus_3: '+3 jours', plus_7: '+1 semaine', plus_14: '+2 semaines', plus_30: '+1 mois',
      clearDate: 'Retirer la date', dateCleared: 'Date retirée', newDate: 'À rendre maintenant le {date}',
      moreTimeTitle: 'Plus de temps pour {what}', setDateTitle: 'Une date de retour pour {what}',

      remindTitle: 'Rappel pour {name}', messageTitle: 'Message à {name}', messageLabel: 'Message',
      tone_gentle: 'Doux', tone_friendly: 'Amical', tone_firm: 'Ferme', tone_returning: 'Je le rends bientôt', tone_moreTime: 'Demander du temps',
      remindHint: 'Modifiez-le si vous voulez, puis partagez-le sur n’importe quelle appli ou copiez-le. Lendly n’envoie rien lui-même.',
      copy: 'Copier', share: 'Partager', msgCopied: 'Copié, prêt à coller', msgShared: 'Rappel noté',
      msg_gentle_thing: 'Salut {name}, j’espère que tout va bien ! Petit rappel pour ce que je t’ai prêté : {what}.{dueLine} Rien ne presse, quand ça t’arrange.',
      msg_friendly_thing: 'Salut {name} ! Quand tu as un moment, tu pourrais me rapporter ce que je t’ai prêté le {since} : {what} ?{dueLine} Merci beaucoup !',
      msg_firm_thing: 'Salut {name}, j’ai besoin de récupérer maintenant ce que je t’ai prêté le {since} : {what}.{dueLine} Tu peux me rapporter ça cette semaine, s’il te plaît ?',
      msg_gentle_money: 'Salut {name}, j’espère que tout va bien ! Petit rappel pour les {left} du {since}.{paidLine}{dueLine} Sans pression, quand tu peux.',
      msg_friendly_money: 'Salut {name} ! Petit rappel pour les {left} que je t’ai prêtés le {since}.{paidLine}{dueLine} Merci !',
      msg_firm_money: 'Salut {name}, j’ai besoin de récupérer maintenant les {left} que je t’ai prêtés le {since}.{paidLine}{dueLine} Tu peux me rembourser cette semaine, s’il te plaît ?',
      msg_returning_thing: 'Salut {name}, je te rapporte très bientôt ce que tu m’as prêté ({what}). Merci beaucoup !',
      msg_moreTime_thing: 'Salut {name}, merci encore pour le prêt ({what}). Ça t’irait si je gardais ça encore quelques jours ?',
      msg_returning_money: 'Salut {name}, je te rembourse les {left} très bientôt. Merci beaucoup pour ton aide !',
      msg_moreTime_money: 'Salut {name}, merci encore pour les {amount}. Ça t’irait si je te remboursais un peu plus tard que prévu ?',
      msg_all: 'Salut {name}, j’espère que tout va bien ! Voici ce que je t’ai prêté et que tu as encore :\n{list}\nQuand tu peux, merci beaucoup !',
      dueLinePast: 'On avait dit le {due}.', dueLineFuture: 'On a dit le {due}, si ça te va toujours.', paidLine: 'Merci pour les {paid} déjà remboursés.',
      sinceDate: 'depuis le {date}', dueDate: 'à rendre le {date}',

      nameLabel: 'Nom', renameTitle: 'Renommer {name}', renameHint: 'Change le nom sur tous les prêts avec cette personne. Pratique pour corriger une faute ou réunir deux orthographes.', renamed: 'S’appelle maintenant {name}',

      theme: 'Apparence', theme_system: 'Comme mon appareil', theme_light: 'Clair', theme_dark: 'Sombre',
      mainCurrency: 'Devise principale', currencyHint: 'Utilisée pour les nouveaux prêts d’argent.',
      soonLabel: 'Bientôt à rendre signifie dans', soonHint: 'Les prêts aussi proches passent dans « Bientôt à rendre ».',
      dataTitle: 'Vos données', exportData: 'Faire une sauvegarde', importData: 'Restaurer une sauvegarde', importDone: 'Sauvegarde restaurée', importBad: 'Ce fichier n’est pas une sauvegarde Lendly',
      eraseAll: 'Tout effacer', eraseQ: 'Effacer tous les prêts et leur historique ?', eraseHint: 'Faites d’abord une sauvegarde si vous hésitez. Vous pouvez annuler juste après.', erased: 'Tout est effacé',
      noDueDates: 'Aucun prêt en cours n’a encore de date de retour', icsDone: { one: '{n} date prête pour votre agenda', other: '{n} dates prêtes pour votre agenda' },
      icsOut: '{name} rend : {what}', icsIn: 'Rendre à {name} : {what}',
      keysHint: 'Touches : N nouveau, H en cours, P personnes, S historique, / rechercher, Z annuler, Échap ferme une fenêtre'
    },

    ar: {
      pageTitle: 'Lendly: تذكّر من عنده أغراضك',
      tagline: 'تذكّر من عنده أغراضك',
      skipLink: 'انتقل إلى المحتوى', sections: 'الأقسام', language: 'اللغة', toggleTheme: 'الوضع الفاتح أو الداكن', settings: 'الإعدادات',
      close: 'إغلاق', cancel: 'إلغاء', undo: 'تراجع', undone: 'تم التراجع', save: 'حفظ', saveFailed: 'تعذّر الحفظ على هذا الجهاز',
      edit: 'تعديل', delete: 'حذف', open: 'فتح', back: 'من عنده ماذا', tabNow: 'الآن', tabPeople: 'الأشخاص', tabStats: 'السجلّ',
      newItem: 'إعارة أو استعارة',

      welcomeTitle: 'لن تتساءل بعد اليوم أين ذهب مثقابك',
      welcomeHint: 'سجّل ما تعيره وما تستعيره، أغراضًا أو مالًا، في ثوانٍ. يتذكّر Lendly من عنده ماذا، ويخبرك بموعد الإرجاع، ويكتب لك تذكيرًا لطيفًا.',
      pitch1: 'من عنده ماذا، والمتأخر والقريب موعده في الأعلى',
      pitch2: 'المال المُعار أو المستعار، يُسدَّد على دفعات، مع رصيد كل شخص',
      pitch3: 'تذكير مهذّب بثلاث نبرات، جاهز للإرسال على أي تطبيق مراسلة',
      pitch4: 'مواعيد الإرجاع في تقويمك، وسجلّ لما عاد في وقته',
      addFirst: 'سجّل أول إعارة', trySample: 'جرّب بأمثلة',
      privacyNote: 'كل شيء يبقى على هذا الجهاز. بلا حساب، بلا وصول إلى جهات الاتصال، بلا تتبّع.',
      sampleLoaded: 'أُضيفت الأمثلة',

      homeTitle: 'من عنده ماذا', openN: { zero: 'لا إعارات جارية', one: 'إعارة جارية واحدة', two: 'إعارتان جاريتان', few: '{n} إعارات جارية', many: '{n} إعارة جارية', other: '{n} إعارة جارية' },
      outWithOthers: 'عند الآخرين', withYou: 'عندك', thingsN: { zero: 'لا أغراض', one: 'غرض واحد', two: 'غرضان', few: '{n} أغراض', many: '{n} غرضًا', other: '{n} غرض' },
      owedToYou: 'لك {amount}', youOweAmount: 'عليك {amount}',
      overdueN: { zero: 'لا متأخر', one: 'واحد متأخر', two: 'اثنان متأخران', few: '{n} متأخرة', many: '{n} متأخرًا', other: '{n} متأخر' },
      dueSoonN: { zero: 'لا شيء قريب', one: 'واحد قريب موعده', two: 'اثنان قريب موعدهما', few: '{n} قريب موعدها', many: '{n} قريب موعدها', other: '{n} قريب موعدها' },
      search: 'بحث', searchPh: 'ابحث عن غرض أو اسم أو ملاحظة', filter: 'عرض',
      filter_all: 'الكل', filter_out: 'مُعار', filter_in: 'مستعار', filter_money: 'مال',
      group_now: 'يحتاج تذكيرًا', group_soon: 'قريب موعده', group_later: 'لاحقًا', group_undated: 'بلا موعد إرجاع',
      noMatch: 'لا نتائج.', allBack: 'كل شيء عاد إلى مكانه.', recentlyBack: 'عاد مؤخرًا', seeHistory: 'عرض السجلّ كاملًا',
      lentTo: 'مُعار إلى {name}', borrowedFrom: 'مستعار من {name}', backOn: 'عاد في {date}',
      agoToday: 'اليوم', agoN: { zero: 'اليوم', one: 'منذ يوم', two: 'منذ يومين', few: 'منذ {n} أيام', many: 'منذ {n} يومًا', other: 'منذ {n} يوم' },
      backOf: 'سُدّد {paid} من {amount}', nothingBack: 'لم يُسدَّد شيء بعد',
      lateN: { zero: 'في موعده', one: 'متأخر يومًا', two: 'متأخر يومين', few: 'متأخر {n} أيام', many: 'متأخر {n} يومًا', other: 'متأخر {n} يوم' },
      dueToday: 'موعده اليوم', dueTomorrow: 'موعده غدًا',
      dueInN: { zero: 'اليوم', one: 'بعد يوم', two: 'بعد يومين', few: 'بعد {n} أيام', many: 'بعد {n} يومًا', other: 'بعد {n} يوم' }, returnedPill: 'عاد', noDate: 'بلا موعد',
      addPayment: 'إضافة دفعة', addPaymentFor: 'إضافة دفعة على {what} مع {name}',
      markBack: 'عاد إليّ', markBackFor: 'أعاد {name} {what}', markGivenBack: 'أعدته', markGivenBackFor: 'أعدت {what} إلى {name}',
      remind: 'تذكير', remindFor: 'ذكّر {name} بـ{what}', message: 'رسالة', messageFor: 'راسل {name} بشأن {what}',

      moneyTitle: '{amount} نقدًا', whoOut: 'مُعار إلى', whoIn: 'مستعار من', leftOf: 'متبقٍّ من {amount}',
      line_backOnTime: 'عاد في وقته، بعد {days}.', line_backLate: 'عاد متأخرًا {late}.', line_back: 'عاد بعد {days}.',
      line_overdueOut: 'متأخر {late}. تذكير لطيف لـ{name} يكفي غالبًا.', line_overdueIn: 'متأخر {late}. أعِده أو اطلب من {name} مهلة أطول.',
      line_todayOut: 'قال {name} اليوم.', line_todayIn: 'قلت إنك ستعيده إلى {name} اليوم.',
      line_noDateOut: 'عند {name} منذ {days}، بلا موعد متّفق عليه.', line_noDateIn: 'عندك منذ {days}، بلا موعد متّفق عليه مع {name}.',
      line_dueOut: 'قال {name} في {date}، بعد {left}.', line_dueIn: 'قلت في {date}، بعد {left}.',
      markRepaid: 'سُدّد كاملًا', markPaidBack: 'سدّدته كاملًا', moreTime: 'مهلة أطول', setDate: 'تحديد موعد', reopen: 'لم يعد بعد',
      details: 'التفاصيل', lentOnLabel: 'تاريخ الإعارة', borrowedOnLabel: 'تاريخ الاستعارة', dueLabel: 'موعد الإرجاع', returnedLabel: 'تاريخ العودة', timeOut: 'المدّة', category: 'نوع الغرض',
      remindersLabel: 'التذكيرات', remindersN: { zero: 'لا شيء', one: 'واحد، في {date}', two: 'اثنان، آخرهما في {date}', few: '{n}، آخرها في {date}', many: '{n}، آخرها في {date}', other: '{n}، آخرها في {date}' },
      movedN: { zero: 'لم يتغيّر', one: 'تغيّر مرة', two: 'تغيّر مرتين', few: 'تغيّر {n} مرات', many: 'تغيّر {n} مرة', other: 'تغيّر {n} مرة' },
      daysN: { zero: '0 يوم', one: 'يوم واحد', two: 'يومين', few: '{n} أيام', many: '{n} يومًا', other: '{n} يوم' },
      daysShort: { zero: '0 يوم', one: 'يوم', two: 'يومان', few: '{n} أيام', many: '{n} يومًا', other: '{n} يوم' },
      timeline: 'التسلسل', ev_lent: 'أُعير إلى {name}', ev_borrowed: 'استُعير من {name}', ev_reminded: 'أُرسل تذكير', ev_messaged: 'أُرسلت رسالة',
      ev_paidYou: 'سُدّد {amount}', ev_youPaid: 'سدّدت {amount}', ev_settled: 'سُدّد كاملًا', ev_back: 'عاد',
      removePayment: 'حذف الدفعة', deleteItem: 'حذف', deleteQ: 'حذف {what}؟', deleteHint: 'يُحذف سجلّه كله معه. يمكنك التراجع مباشرة بعد ذلك.', deleted: 'حُذف {what}',

      peopleTitle: 'الأشخاص', peopleN: { zero: 'لا أحد', one: 'شخص واحد', two: 'شخصان', few: '{n} أشخاص', many: '{n} شخصًا', other: '{n} شخص' },
      hasYoursN: { zero: 'ليس عنده شيء لك', one: 'عنده غرض لك', two: 'عنده غرضان لك', few: 'عنده {n} أغراض لك', many: 'عنده {n} غرضًا لك', other: 'عنده {n} غرض لك' },
      youHaveTheirsN: { zero: 'ليس عندك شيء له', one: 'عندك غرض له', two: 'عندك غرضان له', few: 'عندك {n} أغراض له', many: 'عندك {n} غرضًا له', other: 'عندك {n} غرض له' },
      owesYou: 'عليه لك {amount}', youOwe: 'عليك له {amount}', allSquare: 'لا ديون بينكما', onTimeRate: 'يُرجع في الموعد {pct} من المرات',
      allPeople: 'كل الأشخاص', lendTo: 'أعِر {name}', remindAll: 'ذكّره بكل شيء', rename: 'تغيير الاسم',
      tileHasYours: 'عنده من أغراضك', tileYouHave: 'عندك من أغراضه', tileOnTime: 'عاد في الموعد', tileAvg: 'يحتفظ عادة',
      openNow: 'جارية الآن', pastLoans: 'إعارات سابقة',

      statsTitle: 'السجلّ', exportICS: 'المواعيد إلى التقويم', exportCSV: 'تصدير CSV',
      tileLent: 'إجمالي ما أعرته', tileBorrowed: 'إجمالي ما استعرته', tileBackOnTime: 'عاد في الموعد', tileAvgOut: 'متوسط المدّة',
      longestLine: 'الأطول غيابًا: {what} عند {name}، منذ {days}.', moneyLentTitle: 'المال الذي أعرته', backOfLent: 'سُدّد من أصل {amount} مُعار',
      monthsChart: 'المُعار والعائد، شهرًا بشهر', lentLabel: 'مُعار', backLabel: 'عائد', catsTitle: 'أكثر ما تعيره',
      historyTitle: 'كل ما عاد', noHistory: 'لم يعد شيء بعد.', onTime: 'في الموعد', lateBy: 'متأخر {late}',

      newItemTitle: 'إعارة أو استعارة', editItemTitle: 'تعديل', dir_out: 'أعرت', dir_in: 'استعرت', kind_thing: 'غرض', kind_money: 'مال',
      whatLabel: 'ماذا', whatPh: 'مثقاب، كتاب، خيمة…', amountLabel: 'المبلغ', currency: 'العملة',
      toWhom: 'لمن', fromWhom: 'من مَن', personPh: 'اسم', backBy: 'يُرجَع قبل',
      quickDue_3: '3 أيام', quickDue_7: 'أسبوع', quickDue_14: 'أسبوعان', quickDue_30: 'شهر',
      guessed: '(تخمين)', notes: 'ملاحظات', notesPh: 'حالته، ما اتُّفق عليه، ما يجب تذكّره',
      cat_book: 'كتاب', cat_tool: 'أداة', cat_game: 'لعبة', cat_tech: 'إلكترونيات', cat_clothes: 'ملابس', cat_kitchen: 'مطبخ', cat_sport: 'رياضة',
      cat_camping: 'تخييم', cat_baby: 'رضيع', cat_car: 'سيارة', cat_music: 'موسيقى', cat_other: 'أخرى',
      stillHasN: { zero: 'ليس عند {name} شيء لك.', one: 'ما زال عند {name} غرض لك.', two: 'ما زال عند {name} غرضان لك.', few: 'ما زال عند {name} {n} أغراض لك.', many: 'ما زال عند {name} {n} غرضًا لك.', other: 'ما زال عند {name} {n} غرض لك.' },
      stillOverdueN: { zero: 'لا شيء متأخر.', one: 'واحد منها متأخر.', two: 'اثنان منها متأخران.', few: '{n} منها متأخرة.', many: '{n} منها متأخرًا.', other: '{n} منها متأخر.' },
      addItem: 'حفظ', needDir: 'اختر أعرت أو استعرت', needKind: 'اختر غرضًا أو مالًا', needPerson: 'أضف اسمًا', needTitle: 'اكتب ما هو',
      needAmount: 'أدخل مبلغًا أكبر من صفر', belowPaid: 'هذا أقل مما سُدّد من قبل', badDate: 'اختر تاريخًا صحيحًا',
      dateFuture: 'هذا التاريخ لم يأتِ بعد', dueBeforeDate: 'اختر تاريخًا بعد الإعارة', beforeLent: 'هذا قبل الإعارة',
      addedOut: 'أُعير {what} إلى {name}', addedIn: 'استُعير {what} من {name}', itemSaved: 'حُفظت التعديلات',

      payTitleOut: 'دفعة من {name}', payTitleIn: 'دفعة إلى {name}', leftToPay: 'يتبقّى {amount} للسداد.',
      allOfIt: 'كله: {amount}', halfOfIt: 'النصف: {amount}', dateLabel: 'التاريخ', payNotePh: 'اختياري، مثل: بتحويل بنكي', savePayment: 'حفظ الدفعة',
      badAmount: 'أدخل مبلغًا أكبر من الصفر', noItem: 'هذه الإعارة لم تعد موجودة',
      tooMuch: 'المتبقّي {amount} فقط', paymentSaved: 'حُفظت دفعة {amount}', paymentRemoved: 'حُذفت الدفعة',
      settledOut: 'سدّد {name} كل شيء', settledIn: 'سدّدت كل شيء إلى {name}', restAsPayment: 'يُحفظ المتبقّي {amount} كدفعة أخيرة.',
      backToast: 'أعاد {name} {what}', givenBackToast: 'أعدت {what} إلى {name}', reopened: 'جارية من جديد',
      wasDue: 'كان موعده {date}.', plus_3: '+3 أيام', plus_7: '+أسبوع', plus_14: '+أسبوعان', plus_30: '+شهر',
      clearDate: 'إزالة الموعد', dateCleared: 'أُزيل الموعد', newDate: 'الموعد الآن {date}',
      moreTimeTitle: 'مهلة أطول لـ{what}', setDateTitle: 'موعد إرجاع لـ{what}',

      remindTitle: 'تذكير لـ{name}', messageTitle: 'رسالة إلى {name}', messageLabel: 'الرسالة',
      tone_gentle: 'لطيفة', tone_friendly: 'ودّية', tone_firm: 'حازمة', tone_returning: 'سأعيده قريبًا', tone_moreTime: 'طلب مهلة',
      remindHint: 'عدّلها إن شئت، ثم شاركها على أي تطبيق أو انسخها. Lendly لا يرسل شيئًا بنفسه.',
      copy: 'نسخ', share: 'مشاركة', msgCopied: 'نُسخت، جاهزة للصق', msgShared: 'سُجّل التذكير',
      msg_gentle_thing: 'السلام عليكم {name}، أتمنى أن تكون أمورك بخير! تذكير بسيط بما أعرتك إياه: {what}.{dueLine} لا عجلة، متى ما ناسبك.',
      msg_friendly_thing: 'أهلًا {name}! حين يتسنّى لك، هل يمكنك إرجاع ما أعرتك إياه في {since}: {what}؟{dueLine} شكرًا جزيلًا!',
      msg_firm_thing: 'السلام عليكم {name}، أحتاج الآن إلى استرجاع ما أعرتك إياه في {since}: {what}.{dueLine} هل يمكنك إرجاعه هذا الأسبوع من فضلك؟',
      msg_gentle_money: 'السلام عليكم {name}، أتمنى أن تكون أمورك بخير! تذكير بسيط بمبلغ {left} منذ {since}.{paidLine}{dueLine} بلا ضغط، متى ما استطعت.',
      msg_friendly_money: 'أهلًا {name}! تذكير صغير بمبلغ {left} الذي أعرتك إياه في {since}.{paidLine}{dueLine} شكرًا!',
      msg_firm_money: 'السلام عليكم {name}، أحتاج الآن إلى مبلغ {left} الذي أعرتك إياه في {since}.{paidLine}{dueLine} هل يمكنك سداده هذا الأسبوع من فضلك؟',
      msg_returning_thing: 'السلام عليكم {name}، سأعيد إليك قريبًا جدًا ما أعرتني إياه ({what}). شكرًا جزيلًا!',
      msg_moreTime_thing: 'السلام عليكم {name}، شكرًا مرة أخرى على ما أعرتني إياه ({what}). هل يناسبك أن أحتفظ به بضعة أيام أخرى؟',
      msg_returning_money: 'السلام عليكم {name}، سأسدّد لك {left} قريبًا جدًا. شكرًا جزيلًا على مساعدتك!',
      msg_moreTime_money: 'السلام عليكم {name}، شكرًا مرة أخرى على {amount}. هل يناسبك أن أسدّده بعد الموعد المتّفق عليه بقليل؟',
      msg_all: 'السلام عليكم {name}، أتمنى أن تكون أمورك بخير! هذا ما أعرتك إياه وما زال عندك:\n{list}\nمتى ما استطعت، شكرًا جزيلًا!',
      dueLinePast: 'كنا اتّفقنا على {due}.', dueLineFuture: 'اتّفقنا على {due}، إن كان ما زال يناسبك.', paidLine: 'شكرًا على {paid} التي سدّدتها.',
      sinceDate: 'منذ {date}', dueDate: 'موعده {date}',

      nameLabel: 'الاسم', renameTitle: 'تغيير اسم {name}', renameHint: 'يغيّر الاسم في كل الإعارات مع هذا الشخص. مفيد لتصحيح خطأ أو لدمج كتابتين للاسم.', renamed: 'الاسم الآن {name}',

      theme: 'المظهر', theme_system: 'حسب الجهاز', theme_light: 'فاتح', theme_dark: 'داكن',
      mainCurrency: 'العملة الرئيسية', currencyHint: 'تُستعمل لإعارات المال الجديدة.',
      soonLabel: '«قريب موعده» يعني خلال', soonHint: 'الإعارات التي يقترب موعدها إلى هذا الحد تنتقل إلى «قريب موعده».',
      dataTitle: 'بياناتك', exportData: 'حفظ نسخة احتياطية', importData: 'استعادة نسخة احتياطية', importDone: 'استُعيدت النسخة الاحتياطية', importBad: 'هذا الملف ليس نسخة احتياطية من Lendly',
      eraseAll: 'مسح كل شيء', eraseQ: 'مسح كل الإعارات وسجلّها؟', eraseHint: 'احفظ نسخة احتياطية أولًا إن لم تكن متأكدًا. يمكنك التراجع مباشرة بعد ذلك.', erased: 'مُسح كل شيء',
      noDueDates: 'لا توجد إعارة جارية بموعد إرجاع بعد',
      icsDone: { zero: 'لا مواعيد', one: 'موعد واحد جاهز لتقويمك', two: 'موعدان جاهزان لتقويمك', few: '{n} مواعيد جاهزة لتقويمك', many: '{n} موعدًا جاهزًا لتقويمك', other: '{n} موعد جاهز لتقويمك' },
      icsOut: 'يُرجع {name}: {what}', icsIn: 'أرجِع إلى {name}: {what}',
      keysHint: 'المفاتيح: N جديد، H الآن، P الأشخاص، S السجلّ، / بحث، Z تراجع، Esc يغلق النافذة'
    }
  };

  // Examples, so the app can be tried before adding your own.
  var SAMPLE = {
    en: { people: ['Yasmine', 'Karim', 'Sofiane', 'Mehdi', 'Amina', 'Lina'], book: 'The Alchemist', bookNote: 'My signed copy, small crease on the cover.', controller: 'PS5 controller',
      payNote: 'cash', drill: 'Bosch drill', couscoussier: 'Big couscoussier', tent: '4-person tent', jacket: 'Leather jacket', cable: 'Jump leads' },
    fr: { people: ['Yasmine', 'Karim', 'Sofiane', 'Mehdi', 'Amina', 'Lina'], book: 'L’Alchimiste', bookNote: 'Mon exemplaire dédicacé, petit pli sur la couverture.', controller: 'Manette PS5',
      payNote: 'en espèces', drill: 'Perceuse Bosch', couscoussier: 'Grand couscoussier', tent: 'Tente 4 places', jacket: 'Veste en cuir', cable: 'Câbles de démarrage' },
    ar: { people: ['ياسمين', 'كريم', 'سفيان', 'مهدي', 'أمينة', 'لينة'], book: 'الخيميائي', bookNote: 'نسختي الموقّعة، ثنية صغيرة على الغلاف.', controller: 'يد تحكم PS5',
      payNote: 'نقدًا', drill: 'مثقاب بوش', couscoussier: 'كسكاس كبير', tent: 'خيمة لأربعة أشخاص', jacket: 'جاكيت جلد', cable: 'كابلات تشغيل السيارة' }
  };

  var rules = {};
  function pluralForm(lang, n) {
    var loc = (LANGS[lang] || LANGS.en).locale;
    if (!rules[loc]) {
      try { rules[loc] = new Intl.PluralRules(loc); } catch (e) { rules[loc] = { select: function (x) { return x === 1 ? 'one' : 'other'; } }; }
    }
    return rules[loc].select(n);
  }

  function t(lang, key, vars) {
    var table = STRINGS[lang] || STRINGS.en;
    var v = key in table ? table[key] : STRINGS.en[key];
    if (v === undefined) return key;
    if (typeof v === 'object') {
      var n = vars && typeof vars.n === 'number' ? vars.n : 0;
      v = v[pluralForm(lang in STRINGS ? lang : 'en', n)] || v.other;
    }
    if (vars) v = v.replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? vars[k] : m; });
    return v;
  }

  function detect(list) {
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || '').slice(0, 2).toLowerCase();
      if (LANGS[code]) return code;
    }
    return 'en';
  }

  function sample(lang) { return SAMPLE[lang] || SAMPLE.en; }

  return { LANGS: LANGS, STRINGS: STRINGS, t: t, detect: detect, sample: sample };
});
