/**
 * Gujarati for every fixed string on the guest site (titles, buttons, form
 * labels). Keys are the English text exactly as written in the components;
 * `{name}`-style placeholders are filled in at runtime.
 *
 * Text the couple writes is not here: it is translated per invitation and
 * stored in the invitation's content.
 */
export const GU: Record<string, string> = {
  // Default section titles
  'Meet the couple': 'વર અને કન્યા',
  'Counting the days': 'શુભ ઘડીની રાહમાં',
  'The celebrations': 'શુભ પ્રસંગો',
  'Finding your way': 'સ્થળ અને માર્ગ',
  'Our story': 'અમારી કહાણી',
  Moments: 'યાદગાર પળો',
  'Our families': 'અમારા પરિવાર',
  'Good to know': 'જાણવા જેવું',
  'Will you join us?': 'આપ પધારશો ને?',
  'Blessings & wishes': 'આશીર્વાદ અને શુભેચ્છાઓ',

  // Shared fallbacks
  Bride: 'કન્યા',
  Groom: 'વર',
  '{a} and {b}': '{a} અને {b}',

  // Invite, couple, families, info, footer (sections/basic)
  'Dear {name},': 'સ્નેહી {name},',
  "{name}'s family": '{name}નો પરિવાર',
  'Need help? Call us': 'કોઈ મદદ જોઈએ? અમને ફોન કરો',
  Call: 'ફોન કરો',
  'Call {name}': '{name}ને ફોન કરો',
  'WhatsApp {name}': '{name}ને WhatsApp કરો',
  'Namaste! ': 'નમસ્તે! ',
  'Open map': 'નકશો ખોલો',
  'See on Instagram': 'Instagram પર જુઓ',
  'Open link': 'લિંક ખોલો',
  Logo: 'લોગો',
  'Made with {brand}': '{brand} વડે બનાવેલું',

  // Countdown
  day: 'દિવસ',
  days: 'દિવસ',
  hour: 'કલાક',
  hours: 'કલાક',
  minutes: 'મિનિટ',
  seconds: 'સેકન્ડ',
  'The celebrations have begun.': 'શુભ પ્રસંગોનો પ્રારંભ થઈ ગયો છે.',

  // Events and venue
  'Invite only': 'ફક્ત આમંત્રિતો માટે',
  'Just for you': 'ખાસ આપના માટે',
  Directions: 'રસ્તો જુઓ',
  'Map of {place}': '{place}નો નકશો',
  'Tap to move the map': 'નકશો ખસેડવા ટૅપ કરો',
  'Get directions': 'રસ્તો જુઓ',

  // Gallery and lightbox
  'Photo viewer': 'ફોટો જોવા માટે',
  Close: 'બંધ કરો',
  'Previous photo': 'પાછલો ફોટો',
  'Next photo': 'આગળનો ફોટો',
  '{n} of {total}': '{total}માંથી {n}',
  'Open photo: {caption}': 'ફોટો ખોલો: {caption}',
  'Open photo {n}': 'ફોટો {n} ખોલો',

  // Calendar button (kit)
  'Add to calendar': 'કૅલેન્ડરમાં ઉમેરો',
  'Google Calendar': 'Google કૅલેન્ડર',
  'Apple or Outlook calendar': 'Apple અથવા Outlook કૅલેન્ડર',

  // RSVP
  'Joyfully accept': 'હા, જરૂર આવીશું',
  'Not sure yet': 'હજી નક્કી નથી',
  'Regretfully decline': 'ક્ષમા કરશો, આવી નહીં શકીએ',
  Vegetarian: 'શાકાહારી',
  Jain: 'જૈન',
  'Non-vegetarian': 'માંસાહારી',
  Vegan: 'વીગન',
  'Namaste! This is {name} — about the wedding of {couple}.': 'નમસ્તે! હું {name} — {couple}ના લગ્ન વિશે વાત કરવી છે.',
  'We will miss you, and we are grateful you let us know.': 'આપની ખોટ સાલશે. જણાવવા બદલ આપનો આભાર.',
  '{n} guest': '{n} મહેમાન',
  '{n} guests': '{n} મહેમાન',
  'We have pencilled in {people} for {events}. Update us whenever you know.': '{events} માટે હાલ પૂરતા {people} નોંધ્યા છે. નક્કી થાય એટલે અમને જણાવશો.',
  'We have pencilled in {people}. Update us whenever you know.': 'હાલ પૂરતા {people} નોંધ્યા છે. નક્કી થાય એટલે અમને જણાવશો.',
  'We have saved {people} for {events}.': '{events} માટે {people} નોંધી લીધા છે.',
  'We have saved {people}.': '{people} નોંધી લીધા છે.',
  'Please tell us your name.': 'કૃપા કરીને આપનું નામ જણાવો.',
  'Please choose whether you can come.': 'આપ પધારશો કે નહીં તે પસંદ કરો.',
  'Pick at least one event you will join.': 'આપ જેમાં પધારશો તેવો ઓછામાં ઓછો એક પ્રસંગ પસંદ કરો.',
  'That did not go through. Please try again.': 'માફ કરશો, મોકલી શકાયું નહીં. ફરી પ્રયત્ન કરો.',
  'Kindly respond by {date}.': 'કૃપા કરીને {date} સુધીમાં જવાબ આપશો.',
  'Responses are closed': 'જવાબ સ્વીકારવાનું બંધ થયું છે',
  'The RSVP date was {date}.': 'જવાબ આપવાની છેલ્લી તારીખ {date} હતી.',
  'The RSVP date has passed.': 'જવાબ આપવાની તારીખ વીતી ગઈ છે.',
  'If your plans changed, please call or message the family.': 'આપના આયોજનમાં ફેરફાર થયો હોય તો પરિવારને ફોન અથવા મેસેજ કરશો.',
  'Thank you, {name}': 'આભાર, {name}',
  'Thank you, {name}!': 'આભાર, {name}!',
  'Change my response': 'જવાબ બદલો',
  'Your name': 'આપનું નામ',
  'Will you be there?': 'આપ પધારશો?',
  'How many of you, including you?': 'આપ સહિત કેટલા જણ પધારશો?',
  'One fewer': 'એક ઓછું',
  'One more': 'એક વધુ',
  'Up to {max} on this invitation.': 'આ આમંત્રણમાં વધુમાં વધુ {max} જણ.',
  'Which celebrations will you join?': 'આપ કયા પ્રસંગોમાં પધારશો?',
  'Food preference': 'ભોજનની પસંદગી',
  'Phone number': 'ફોન નંબર',
  'Optional. Only so the family can reach you about travel or changes.': 'મરજિયાત. મુસાફરી કે કોઈ ફેરફાર વિશે પરિવાર આપનો સંપર્ક કરી શકે તે માટે જ.',
  'A note for the couple': 'વર-કન્યા માટે સંદેશ',
  Optional: 'મરજિયાત',
  'Sending…': 'મોકલાય છે…',
  'Update my response': 'જવાબ સુધારો',
  'Send my response': 'જવાબ મોકલો',
  'Prefer WhatsApp?': 'WhatsApp વધુ અનુકૂળ છે?',
  'Message the family': 'પરિવારને મેસેજ કરો',

  // Messages from the server, shown as form errors
  'You seem to be offline. Check your connection and try again.': 'ઇન્ટરનેટ કનેક્શન નથી લાગતું. તપાસીને ફરી પ્રયત્ન કરો.',
  'Something went wrong. Please try again.': 'કંઈક ખોટું થયું. ફરી પ્રયત્ન કરો.',
  'Too many attempts. Wait a minute and try again.': 'ઘણા બધા પ્રયત્નો થયા. એક મિનિટ પછી ફરી પ્રયત્ન કરો.',
  'This invitation could not be found.': 'આ આમંત્રણ મળ્યું નહીં.',
  'RSVPs for this invitation have closed. Please call the family directly.': 'આ આમંત્રણ માટે જવાબ સ્વીકારવાનું બંધ થયું છે. કૃપા કરીને પરિવારને સીધો ફોન કરશો.',
  'This personal link is no longer valid. Ask the family for a new one.': 'આ અંગત લિંક હવે માન્ય નથી. પરિવાર પાસેથી નવી લિંક મેળવશો.',
  'Wishes are turned off for this invitation.': 'આ આમંત્રણમાં શુભેચ્છા સંદેશ બંધ છે.',

  // Wishes
  'Please add your name so they know who it is from.': 'કોના તરફથી છે તે જણાય તે માટે આપનું નામ લખો.',
  'Write a few words for the couple.': 'વર-કન્યા માટે બે શબ્દો લખો.',
  'Your wish': 'આપની શુભેચ્છા',
  'A blessing, a memory, a little advice…': 'આશીર્વાદ, કોઈ યાદ કે નાનકડી શીખ…',
  'Sent with love. Send another': 'સ્નેહ પહોંચી ગયો. બીજો સંદેશ મોકલો',
  'Send your wishes': 'શુભેચ્છા મોકલો',
  'Show more wishes': 'વધુ શુભેચ્છાઓ જુઓ',

  // Music button and track names
  'Pause music': 'સંગીત થોભાવો',
  'Play music': 'સંગીત વગાડો',
  'Now playing': 'સંગીત ચાલુ છે',
  'Music paused': 'સંગીત બંધ છે',
  Shehnai: 'શરણાઈ',
  Santoor: 'સંતૂર',
  Sitar: 'સિતાર',
  Bansuri: 'બંસરી',
  Piano: 'પિયાનો',
  Music: 'સંગીત',

  // Page title
  'Wedding invitation': 'લગ્ન આમંત્રણ',

  // Heroes and intros, all templates
  'Together with their families': 'બંને પરિવારો સહર્ષ',
  'Invitation cover': 'આમંત્રણ પત્રિકા',
  'You are invited': 'આપને ભાવભર્યું આમંત્રણ',
  'You are warmly invited': 'આપને હાર્દિક આમંત્રણ',
  'to celebrate': 'ઉજવણીમાં પધારવા',
  'to the wedding of': 'શુભ લગ્ન પ્રસંગે',

  // Haveli
  'Open the doors': 'દ્વાર ખોલો',
  'Every ceremony is a reason to gather. Here is where and when.': 'દરેક વિધિ મળવાનો એક અવસર છે. ક્યાં અને ક્યારે, તે અહીં જુઓ.',
  'Earlier photos': 'પાછલા ફોટા',
  'More photos': 'વધુ ફોટા',
  'Two families, one courtyard, and a lifetime of stories.': 'બે પરિવાર, એક આંગણું અને જીવનભરની વાતો.',
  'Keep scrolling': 'આગળ સ્ક્રોલ કરો',
  'The bride': 'કન્યા',
  'The groom': 'વરરાજા',

  // Chandni
  'Light a lantern': 'ફાનસ પ્રગટાવો',
  'invites you to a night under the stars': 'તારાઓ ભરી રાતમાં પધારવા આપને આમંત્રણ',
  'invite you to a night under the stars': 'તારાઓ ભરી રાતમાં પધારવા આપને આમંત્રણ',
  'under a {phase}': 'આકાશમાં {phase}',
  'The moon will be a {phase} that night.': 'તે રાત્રે આકાશમાં {phase} હશે.',
  'Follow the stars from one celebration to the next.': 'તારાઓના સથવારે એક પ્રસંગથી બીજા પ્રસંગ સુધી.',
  'new moon': 'નવો ચંદ્ર',
  'waxing crescent': 'સુદની ચંદ્રલેખા',
  'first quarter moon': 'સુદ આઠમનો ચાંદ',
  'waxing gibbous': 'વધતો ચાંદ',
  'full moon': 'પૂનમનો ચાંદ',
  'waning gibbous': 'ઢળતો ચાંદ',
  'last quarter moon': 'વદ આઠમનો ચાંદ',
  'waning crescent': 'વદની ચંદ્રલેખા',

  // Mangalam
  'Light the lamp': 'દીપ પ્રગટાવો',
  'Each ceremony, inscribed for you.': 'દરેક વિધિ, આપના માટે અંકિત.',

  // Noor
  'Step inside': 'અંદર પધારો',
  'Each ceremony has its own evening. Here is when and where.': 'દરેક વિધિની પોતાની એક સાંજ છે. ક્યારે અને ક્યાં, તે અહીં જુઓ.',

  // Gulaab
  'To the {name}': 'પ્રતિ, {name}',
  'To {name}': 'પ્રતિ, {name}',
  'To you, with love': 'આપને સ્નેહસહ',
  'Invitation envelope': 'આમંત્રણનું કવર',
  'has sent you an invitation': 'તરફથી આપને આમંત્રણ',
  'have sent you a letter': 'તરફથી આપને સ્નેહપત્ર',
  'You are invited to': 'આપને સ્નેહભર્યું આમંત્રણ',
  'are getting married': 'લગ્નબંધનમાં બંધાઈ રહ્યાં છે',
  'Break the seal': 'મહોર ખોલો',
};
