import type { Messages } from "./translate";

/**
 * Tagalog for every English text people see, except in the admin area. Words
 * in braces, like {name}, are filled in and must stay as they are. When an
 * English text changes, change it here too; `npm test` lists what's missing.
 */
export const tl: Messages = {
  "Password changed. Your other devices have been signed out.":
    "Napalitan na ang password. Na-sign out na ang iba mong device.",
  "This account can't be deleted from here. Reload the page.":
    "Hindi mabubura ang account na ito mula rito. I-reload ang page.",
  "Enter your password.": "Ilagay ang password mo.",
  "To confirm it's you, sign out, sign in again, and come back here within {n} minutes.":
    "Para matiyak na ikaw ito, mag-sign out, mag-sign in ulit, at bumalik dito sa loob ng {n} minuto.",
  "If an account exists for {email}, a link to reset your password is on its way. It expires in 30 minutes.":
    "Kung may account ang {email}, may paparating na link para palitan ang password mo. Mawawalan ito ng bisa pagkalipas ng 30 minuto.",
  "If {email} is waiting to be verified, a new link is on its way.":
    "Kung hindi pa nakukumpirma ang {email}, may paparating na bagong link.",
  "Something went wrong. Try again.": "May nangyaring mali. Subukan ulit.",
  "You can't accept work while your service profile is suspended.":
    "Hindi ka makakatanggap ng trabaho habang suspendido ang service profile mo.",
  "You blocked this client. Decline the request, or unblock them in Settings.":
    "Na-block mo ang client na ito. Tanggihan ang request, o i-unblock siya sa Settings.",
  "This request can't be accepted anymore. You can decline it.":
    "Hindi na matatanggap ang request na ito. Puwede mo itong tanggihan.",
  "This request can't be accepted anymore. Reload the page to see what changed.":
    "Hindi na matatanggap ang request na ito. I-reload ang page para makita ang nagbago.",
  "This request was already answered, cancelled or has expired. Reload the page.":
    "Nasagot na, nakansela na o lampas na ang request na ito. I-reload ang page.",
  "Complete your profile before you book someone.":
    "Kumpletuhin muna ang profile mo bago mag-book.",
  "You can't book yourself.": "Hindi mo puwedeng i-book ang sarili mo.",
  "You blocked this service provider. You can unblock them in Settings.":
    "Na-block mo ang service provider na ito. Puwede mo siyang i-unblock sa Settings.",
  "This service provider isn't taking work right now.":
    "Hindi tumatanggap ng trabaho ngayon ang service provider na ito.",
  "Choose the kind of work.": "Piliin ang uri ng trabaho.",
  "You already asked this service provider for that day and time.":
    "May request ka na sa service provider na ito para sa araw at oras na iyan.",
  "This booking can't be cancelled anymore. Reload the page.":
    "Hindi na makakansela ang booking na ito. I-reload ang page.",
  "This job can't be marked as done. Reload the page to see what changed.":
    "Hindi mamarkahang tapos ang trabahong ito. I-reload ang page para makita ang nagbago.",
  "This can't be reported. Reload the page to see what changed.":
    "Hindi ito mairereport. I-reload ang page para makita ang nagbago.",
  "This report can't be answered anymore. Reload the page.":
    "Hindi na masasagot ang report na ito. I-reload ang page.",
  "You can't review this booking.": "Hindi mo mare-review ang booking na ito.",
  "This person's account is gone, so you can't review them.":
    "Wala na ang account ng taong ito, kaya hindi mo na siya mare-review.",
  "You already reviewed this booking.": "Na-review mo na ang booking na ito.",
  "You can't write to this person.": "Hindi mo masusulatan ang taong ito.",
  "This conversation isn't available anymore.": "Hindi na available ang usapang ito.",
  "{name} sent you a message": "May mensahe sa iyo si {name}",
  "About the post “{title}”.": "Tungkol sa post na “{title}”.",
  "Open the conversation to read it and reply.":
    "Buksan ang usapan para basahin at sagutin ito.",
  "Read the message": "Basahin ang mensahe",
  "Complete your profile before you post.":
    "Kumpletuhin muna ang profile mo bago mag-post.",
  "Set up your service profile before you offer services.":
    "Gumawa muna ng service profile bago mag-alok ng serbisyo.",
  "You can't post offers while your service profile is suspended.":
    "Hindi ka makakapag-post ng alok habang suspendido ang service profile mo.",
  "This post isn't open anymore.": "Hindi na bukas ang post na ito.",
  "This post can't be put back. Reload the page.":
    "Hindi na maibabalik ang post na ito. I-reload ang page.",
  "This is your own post.": "Sarili mong post ito.",
  "Set up your service profile before you offer to help.":
    "Gumawa muna ng service profile bago mag-alok ng tulong.",
  "You can't offer to help while your service profile is suspended.":
    "Hindi ka makakapag-alok ng tulong habang suspendido ang service profile mo.",
  "You can't offer to help with this post.":
    "Hindi ka makakapag-alok ng tulong sa post na ito.",
  "You already offered to help with this.": "Nag-alok ka na ng tulong dito.",
  "{name} offered to help": "Nag-alok ng tulong si {name}",
  "About your post “{title}”. Read their message, then reply or book them.":
    "Tungkol sa post mong “{title}”. Basahin ang mensahe niya, saka sumagot o i-book siya.",
  "See who offered": "Tingnan kung sino ang nag-alok",
  "Set up your account first.": "I-set up muna ang account mo.",
  "Your details are saved.": "Na-save na ang mga detalye mo.",
  "Pick at least one kind of work.": "Pumili ng kahit isang uri ng trabaho.",
  "Your service profile is saved.": "Na-save na ang service profile mo.",
  "Set up your service profile first.": "Gumawa muna ng service profile.",
  "Someone else has to review you.": "Ibang admin ang dapat mag-review sa iyo.",
  "Someone already changed this. Reload the page.":
    "May nagbago na nito. I-reload ang page.",
  "You can't report or block this person. Reload the page.":
    "Hindi mo mairereport o maba-block ang taong ito. I-reload ang page.",
  "Someone already handled this. Reload the page.":
    "May umasikaso na nito. I-reload ang page.",
  "Reset password": "Palitan ang password",
  "Reset your password": "Palitan ang password mo",
  "Enter the email you signed up with and we'll send you a link to choose a new password.":
    "Ilagay ang email na ginamit mo sa pag-sign up at padadalhan ka namin ng link para pumili ng bagong password.",
  "Remembered it?": "Naalala mo na?",
  "Back to sign in": "Bumalik sa sign in",
  "Job board": "Job board",
  "Choose a new password": "Pumili ng bagong password",
  "This link has expired": "Wala nang bisa ang link na ito",
  "Reset links work once and expire after 30 minutes. Request a new one to continue.":
    "Isang beses lang gagana ang link at may bisa ito nang 30 minuto. Humingi ng bago para magpatuloy.",
  "Request a new link": "Humingi ng bagong link",
  "After saving, you'll be signed out on every device and can sign in with the new password.":
    "Pagka-save, masa-sign out ka sa lahat ng device at puwede ka nang mag-sign in gamit ang bagong password.",
  "Sign in": "Mag-sign in",
  "An account with this email already exists. Sign in with your email and password instead.":
    "May account na sa email na ito. Mag-sign in gamit ang email at password mo.",
  "Too many sign-in attempts. Try again in a few minutes.":
    "Masyadong maraming subok na mag-sign in. Subukan ulit pagkalipas ng ilang minuto.",
  "That sign-in option isn't available. Use your email and password.":
    "Hindi available ang paraang iyan ng pag-sign in. Gamitin ang email at password mo.",
  "Sign-in was cancelled before it finished.":
    "Nakansela ang pag-sign in bago ito natapos.",
  "Sign in to continue to the page you opened.":
    "Mag-sign in para magpatuloy sa page na binuksan mo.",
  "Welcome back.": "Welcome ulit.",
  "Password updated. Sign in with your new password.":
    "Napalitan na ang password. Mag-sign in gamit ang bago mong password.",
  "Your account has been deleted.": "Nabura na ang account mo.",
  "Sign-in didn't finish. Try again.": "Hindi natapos ang pag-sign in. Subukan ulit.",
  "New here?": "Bago ka rito?",
  "Create an account": "Gumawa ng account",
  "Create account": "Gumawa ng account",
  "One account to offer a service, hire someone or apply for a job.":
    "Isang account para mag-alok ng serbisyo, kumuha ng gagawa o mag-apply sa trabaho.",
  "See {link} and who can see it.": "Tingnan {link} at kung sino ang makakakita nito.",
  "what we keep about you": "kung ano ang itinatago naming impormasyon mo",
  "Already have an account?": "May account ka na?",
  "Verify your email": "Kumpirmahin ang email mo",
  "This link isn't valid": "Hindi valid ang link na ito",
  "Verification links expire after 24 hours and stop working once a newer one is sent. Enter your email to get a new link.":
    "May bisa ang link nang 24 na oras, at hindi na ito gagana kapag may mas bagong ipinadala. Ilagay ang email mo para makakuha ng bagong link.",
  "Check your email": "Tingnan ang email mo",
  "We sent a verification link to {email}. Open it to finish setting up your account.":
    "Nagpadala kami ng link sa {email}. Buksan ito para matapos ang paggawa ng account mo.",
  "We sent you a verification link. Open it to finish setting up your account.":
    "Nagpadala kami sa iyo ng link. Buksan ito para matapos ang paggawa ng account mo.",
  "Nothing arrived after a few minutes? Check your spam folder, or send a new link.":
    "Wala pa ring dumating pagkalipas ng ilang minuto? Tingnan ang spam folder mo, o magpadala ng bagong link.",
  "Already verified?": "Nakumpirma mo na?",
  "Set up your account": "I-set up ang account mo",
  "Fix your details": "Ayusin ang mga detalye mo",
  "{name} was declined: {reason}": "Hindi naaprubahan ang {name}: {reason}",
  "Your bookings": "Mga booking mo",
  "People you asked to do work for you.":
    "Mga taong hiniling mong gumawa ng trabaho para sa iyo.",
  "Your request is sent. Their answer will show here.":
    "Naipadala na ang request mo. Lalabas dito ang sagot niya.",
  "Client dashboard": "Dashboard bilang client",
  "Past jobs": "Mga dating trabaho",
  Done: "Tapos na",
  "Reported as a no-show": "Iniulat na hindi dumating",
  "You cancelled": "Kinansela mo",
  "Client cancelled": "Kinansela ng client",
  Dashboard: "Dashboard",
  "Jobs you accepted that are done, cancelled or reported as a no-show.":
    "Mga trabahong tinanggap mo na tapos na, nakansela o iniulat na hindi ka dumating.",
  "There are no more jobs.": "Wala nang iba pang trabaho.",
  "Finished jobs are listed here.": "Dito makikita ang mga natapos na trabaho.",
  "Former member": "Dating miyembro",
  "No price given": "Walang ibinigay na presyo",
  "They gave you {rating} out of 5": "Binigyan ka niya ng {rating} sa 5",
  "You gave {rating} out of 5": "Binigyan mo siya ng {rating} sa 5",
  Pages: "Mga pahina",
  Newer: "Mas bago",
  Older: "Mas luma",
  "{name} is waiting for approval. An admin will check its details.":
    "Hinihintay pa ang pag-apruba sa {name}. Titingnan ng admin ang mga detalye nito.",
  "Welcome, {name}": "Welcome, {name}",
  "Signed in as {email}.": "Naka-sign in bilang {email}.",
  Status: "Status",
  Barangay: "Barangay",
  "Contact number": "Contact number",
  "New message": "Bagong mensahe",
  Messages: "Mensahe",
  "Write to {name}": "Sumulat kay {name}",
  "Between you and the people you work with or hire.":
    "Usapan ninyo ng mga katrabaho mo o ng mga kinuha mong gumawa.",
  "No messages yet. You can ask a service provider a question from their page.":
    "Wala pang mensahe. Puwede kang magtanong sa isang service provider mula sa page niya.",
  "Find help": "Maghanap",
  Client: "Client",
  "Service provider": "Service provider",
  "{n} new": "{n} bago",
  "About: {title}": "Tungkol sa: {title}",
  "You: ": "Ikaw: ",
  Conversation: "Usapan",
  "About:": "Tungkol sa:",
  "See and book": "Tingnan at i-book",
  "Only the latest {n} messages are shown.":
    "Ang pinakabagong {n} mensahe lang ang ipinapakita.",
  You: "Ikaw",
  "New post": "Bagong post",
  "Your posts": "Mga post mo",
  "Post on the job board": "Mag-post sa job board",
  "What you put on the {board}.": "Mga inilagay mo sa {board}.",
  "job board": "job board",
  "You haven't posted anything yet. Say what you need done, and service providers can offer to help.":
    "Wala ka pang post. Sabihin kung ano ang kailangan mong ipagawa, at puwedeng mag-alok ng tulong ang mga service provider.",
  "Removed by an admin": "Inalis ng admin",
  "Filled, off the board": "May nakuha na, wala na sa board",
  Closed: "Sarado na",
  "Last day has passed": "Lampas na sa huling araw",
  "On the board until {day}": "Nasa board hanggang {day}",
  "On the board": "Nasa board",
  "{n} offer": "{n} alok",
  "{n} offers": "{n} alok",
  "No offers yet": "Wala pang alok",
  "Close post": "Isara ang post",
  "Take this off the job board? You can't reopen it.":
    "Aalisin ito sa job board? Hindi mo na ito mabubuksan ulit.",
  "Yes, close it": "Oo, isara",
  "Keep it": "Huwag na",
  "Put back on the board": "Ibalik sa board",
  "Look for more people? Others can offer to help again.":
    "Maghahanap pa ng iba? Puwede ulit mag-alok ng tulong ang iba.",
  "Yes, put it back": "Oo, ibalik",
  "Not now": "Hindi muna",
  "Barangay {barangay} · Member since {month}":
    "Barangay {barangay} · Miyembro mula {month}",
  Verified: "Verified",
  "Your profile": "Profile mo",
  "Your details": "Mga detalye mo",
  "Providers see your name and barangay when you message or book them.":
    "Nakikita ng mga provider ang pangalan at barangay mo kapag nagmensahe ka o nag-book sa kanila.",
  Hiring: "Pagkuha ng gagawa",
  Bookings: "Booking",
  "Rating from providers": "Rating mula sa mga provider",
  "Providers can review you after a job is done, and see your rating when you ask to book them. Payment is made directly to the provider, outside the site.":
    "Puwede kang i-review ng mga provider pagkatapos ng trabaho, at nakikita nila ang rating mo kapag nag-request ka ng booking. Direkta kang nagbabayad sa provider, hindi dito sa site.",
  "Find a service provider": "Maghanap ng service provider",
  "What providers said": "Sabi ng mga provider",
  "Service provider profile": "Profile bilang service provider",
  "Offer your services": "Mag-alok ng serbisyo",
  "Post offers on the job board and get booked by people nearby. You can still hire others with the same account.":
    "I-post ang mga alok mo sa job board para ma-book ka ng mga malapit sa iyo. Puwede ka pa ring kumuha ng ibang gagawa gamit ang parehong account.",
  "Tell clients what you do": "Sabihin sa mga client kung ano ang ginagawa mo",
  "A short headline and your usual free times.":
    "Maikling paglalarawan at ang karaniwang libre mong oras.",
  "Post your offers": "I-post ang mga alok mo",
  "Set your price per job, hour, day or load.":
    "Itakda ang presyo mo kada trabaho, oras, araw o karga.",
  "Accept bookings": "Tumanggap ng mga booking",
  "Clients see your number only after you accept.":
    "Makikita lang ng client ang number mo kapag tinanggap mo na.",
  "Get reviewed": "Makakuha ng review",
  "Clients rate you after the work is done.":
    "Bibigyan ka ng rating ng client pagkatapos ng trabaho.",
  "An admin has suspended your service profile. You and your offers are hidden from clients.":
    "Sinuspinde ng admin ang service profile mo. Hindi ka nakikita ng mga client, pati ang mga alok mo.",
  "Your service profile": "Service profile mo",
  "Shown on every offer you post.": "Makikita sa bawat alok na ipo-post mo.",
  "How clients see you": "Ganito ka makikita ng mga client",
  "Barangay {barangay}": "Barangay {barangay}",
  Experience: "Karanasan",
  "Not given": "Hindi nakasaad",
  "{n} year": "{n} taon",
  "{n} years": "{n} taon",
  "Taking work": "Tumatanggap ng trabaho",
  "Not taking work": "Hindi tumatanggap ng trabaho",
  "Usually free": "Karaniwang libre",
  Morning: "Umaga",
  Afternoon: "Hapon",
  "The Verified badge is optional and given by an admin. You don't need it to offer services.":
    "Hindi kailangan ang Verified badge, at admin ang nagbibigay nito. Makakapag-alok ka ng serbisyo kahit wala ito.",
  "People taking work right now. Pick one, tell them what you need, and wait for their answer.":
    "Mga taong tumatanggap ng trabaho ngayon. Pumili ng isa, sabihin ang kailangan mo, at hintayin ang sagot niya.",
  "Search by work, name or barangay": "Maghanap ayon sa trabaho, pangalan o barangay",
  "Work, name or barangay": "Trabaho, pangalan o barangay",
  Search: "Maghanap",
  "Kind of work": "Uri ng trabaho",
  "Any kind": "Kahit anong uri",
  "Any barangay": "Kahit saang barangay",
  "Usually free on": "Karaniwang libre tuwing",
  "Any day": "Kahit anong araw",
  "The first {n} service providers. Search or filter to see others.":
    "Ang unang {n} service provider. Maghanap o mag-filter para makita ang iba.",
  "{n} service provider": "{n} service provider",
  "{n} service providers": "{n} service provider",
  "Clear search and filters": "Alisin ang hinanap at mga filter",
  "Nobody matches all of that. Try fewer filters, or post what you need and let service providers come to you.":
    "Walang tugma sa lahat ng iyan. Bawasan ang filter, o i-post ang kailangan mo at hayaang lumapit sa iyo ang mga service provider.",
  "No other service providers are taking work yet.":
    "Wala pang ibang service provider na tumatanggap ng trabaho.",
  "Post what you need": "I-post ang kailangan mo",
  "Kinds of work": "Mga uri ng trabaho",
  Rating: "Rating",
  "No reviews yet": "Wala pang review",
  Reviews: "Mga review",
  "Request a booking": "Mag-request ng booking",
  "Edit your profile": "I-edit ang profile mo",
  "This is your own page, as clients see it. They fill in their request here.":
    "Ito ang sarili mong page, gaya ng nakikita ng mga client. Dito nila pinupunan ang request nila.",
  "Open settings": "Buksan ang Settings",
  "You blocked {name}. You can unblock them in Settings.":
    "Na-block mo si {name}. Puwede mo siyang i-unblock sa Settings.",
  "Find someone else": "Maghanap ng iba",
  "{name} isn't taking work right now.": "Hindi tumatanggap ng trabaho ngayon si {name}.",
  "Complete your profile": "Kumpletuhin ang profile mo",
  "They can accept or decline. If they accept, you can both see each other's contact number. Not sure yet?":
    "Puwede niyang tanggapin o tanggihan. Kapag tinanggap, makikita ninyo ang contact number ng isa't isa. Hindi ka pa sigurado?",
  "Ask a question first": "Magtanong muna",
  "Report or block": "I-report o i-block",
  "Report or block {name}": "I-report o i-block si {name}",
  Report: "I-report",
  "If you're in danger, call 911 first.": "Kung nasa panganib ka, tumawag muna sa 911.",
  "Admins will be able to read the latest messages in this conversation.":
    "Mababasa ng mga admin ang mga pinakabagong mensahe sa usapang ito.",
  "Admins will see who sent this.": "Makikita ng mga admin kung sino ang nagpadala nito.",
  Blocked: "Na-block",
  Block: "I-block",
  "You can't book or message each other, or see each other in Find help. Bookings you already have stay, so cancel those yourself.":
    "Hindi ninyo maibu-book o mamemensahe ang isa't isa, o makikita sa paghahanap. Mananatili ang mga booking ninyo, kaya ikaw mismo ang magkansela ng mga iyon.",
  "You won't be able to book or message each other, or see each other in Find help. Bookings you already have stay, so cancel those yourself.":
    "Hindi na ninyo maibu-book o mamemensahe ang isa't isa, o makikita sa paghahanap. Mananatili ang mga booking ninyo, kaya ikaw mismo ang magkansela ng mga iyon.",
  Settings: "Settings",
  Language: "Wika",
  "Kept on this device. Emails about your bookings come in both languages.":
    "Naka-save sa device na ito. Nasa dalawang wika ang mga email tungkol sa mga booking mo.",
  Password: "Password",
  "Changing your password signs you out on every other device.":
    "Kapag nagpalit ka ng password, masa-sign out ka sa lahat ng iba mong device.",
  "You sign in with a connected account, so there's no password to change.":
    "Nagsa-sign in ka gamit ang nakakonektang account, kaya walang password na papalitan.",
  Sessions: "Mga naka-sign in",
  "Devices currently signed in to your account. Sign out any you don't recognize.":
    "Mga device na naka-sign in ngayon sa account mo. I-sign out ang hindi mo kilala.",
  "Blocked people": "Mga na-block mo",
  "You can't book, message or find each other. They aren't told.":
    "Hindi ninyo maibu-book, mamemensahe o makikita ang isa't isa. Hindi namin ito sinasabi sa kanila.",
  "You haven't blocked anyone.": "Wala ka pang na-block.",
  "Delete account": "Burahin ang account",
  "This can't be undone. See {link}.": "Hindi na ito mababawi. Tingnan {link}.",
  "what we still keep": "kung ano ang matitira sa amin",
  "You help run this site. Ask an owner to change your role to User first, then come back here.":
    "Tumutulong kang magpatakbo ng site na ito. Ipapalit muna sa owner ang role mo sa User, saka bumalik dito.",
  "Your service profile is suspended, so you can't delete your account yourself. An admin has to do it.":
    "Suspendido ang service profile mo, kaya hindi mo mabubura ang account mo. Admin ang kailangang gumawa nito.",
  "Something went wrong": "May nangyaring mali",
  "Try again in a moment.": "Subukan ulit maya-maya.",
  "Try again": "Subukan ulit",
  Post: "Post",
  "This is filled: a service provider accepted your booking. It's off the job board, and only you can see it.":
    "May nakuha na: tinanggap ng isang service provider ang booking mo. Wala na ito sa job board, at ikaw lang ang nakakakita nito.",
  "Only you can see this. It isn't on the job board anymore.":
    "Ikaw lang ang nakakakita nito. Wala na ito sa job board.",
  "Offers to help": "Mga nag-alok ng tulong",
  "Nobody has offered yet. You'll get an email when someone does.":
    "Wala pang nag-aalok. Mag-e-email kami kapag mayroon na.",
  "See {name} and book": "Tingnan si {name} at mag-book",
  "Reply to {name}": "Sagutin si {name}",
  Reply: "Sagutin",
  Admin: "Admin",
  "Remove post": "Alisin ang post",
  "Take this off the job board? It can't be put back.":
    "Aalisin ito sa job board? Hindi na ito maibabalik.",
  "Yes, remove it": "Oo, alisin",
  "More posts": "Iba pang post",
  "Post again": "Mag-post ulit",
  "Sign in to offer help": "Mag-sign in para mag-alok ng tulong",
  "Set up a service profile first, so they can see who you are.":
    "Gumawa muna ng service profile, para makilala ka nila.",
  "You offered to help. If they book you, the request shows on your dashboard.":
    "Nag-alok ka ng tulong. Kapag nag-book siya sa iyo, lalabas ang request sa dashboard mo.",
  "Open conversation": "Buksan ang usapan",
  "There’s nothing here.": "Wala rito ang hinahanap mo.",
  "The post may have been taken down, or the link may be wrong.":
    "Baka inalis na ang post, o mali ang link.",
  "Go to the job board": "Pumunta sa job board",
  "Find work": "May trabaho",
  "close to home.": "malapit lang.",
  "Local services in our municipality, on one board. Company and LGU jobs are coming later.":
    "Mga lokal na serbisyo sa ating bayan, nasa iisang board. Susunod ang mga trabaho sa kompanya at LGU.",
  "Look around without an account.": "Tumingin-tingin kahit walang account.",
  "Your stop": "Dito ka na bababa",
  "One account, whichever side you’re on.": "Isang account, client ka man o provider.",
  "Use it to offer a service, hire someone, or both.":
    "Gamitin para mag-alok ng serbisyo, kumuha ng gagawa, o pareho.",
  Privacy: "Privacy",
  "What {app} keeps about you, who can see it and how to delete it.":
    "Ano ang itinatago ng {app} na impormasyon mo, sino ang makakakita nito, at paano ito buburahin.",
  " or ": " o ",
  "Your privacy": "Ang privacy mo",
  "What {app} keeps about you, who can see it, and how to delete it. {app} is an independent project, not an official website of the municipal government. Last updated {day}.":
    "Ano ang itinatago ng {app} na impormasyon mo, sino ang makakakita nito, at paano ito buburahin. Ang {app} ay hiwalay na proyekto at hindi opisyal na website ng pamahalaang bayan. Huling binago noong {day}.",
  "What we keep": "Ang itinatago namin",
  "Your account:": "Ang account mo:",
  "your email address, and your password in a scrambled form nobody can read.":
    "ang email address mo, at ang password mo sa naka-scramble na anyong hindi mababasa ninuman.",
  "If you sign in with {social}, we get your name, email address and picture from them.":
    "Kung mag-sign in ka gamit ang {social}, makukuha namin mula sa kanila ang pangalan, email address at larawan mo.",
  "Your profile:": "Ang profile mo:",
  "your name, mobile number and barangay. Service providers add their work, experience and free times.":
    "ang pangalan, mobile number at barangay mo. Idinaragdag ng mga service provider ang trabaho, karanasan at libreng oras nila.",
  "What you do here:": "Ang ginagawa mo rito:",
  "your posts, bookings, messages and reviews, and anyone you block or report. A booking can include an exact address.":
    "ang mga post, booking, mensahe at review mo, at ang sinumang i-block o i-report mo. Maaaring may eksaktong address ang isang booking.",
  "Companies and offices:": "Mga kompanya at opisina:",
  "the name, contact number, barangay, address and email you give when you register one.":
    "ang pangalan, contact number, barangay, address at email na ibinigay mo nang irehistro ito.",
  "Your devices:": "Ang mga device mo:",
  "the internet address and browser of each device you sign in with, so you can spot one that isn't yours.":
    "ang internet address at browser ng bawat device na ginagamit mo sa pag-sign in, para mapansin mo kung may hindi sa iyo.",
  "We use all this to run your account, connect clients with service providers, and keep people safe. We don't sell it, show ads or track you on other websites.":
    "Ginagamit namin ang lahat ng ito para patakbuhin ang account mo, pagtagpuin ang mga client at service provider, at panatilihing ligtas ang mga tao. Hindi namin ito ibinebenta, wala kaming ads, at hindi ka namin sinusundan sa ibang website.",
  "Who can see it": "Sino ang makakakita",
  "Anyone, even without an account:": "Kahit sino, kahit walang account:",
  "your open posts, with your name, barangay and any rating as a service provider.":
    "ang mga bukas mong post, kasama ang pangalan at barangay mo at ang rating mo bilang service provider kung mayroon.",
  "People with an account:": "Mga taong may account:",
  "a service provider's profile and reviews.":
    "ang profile at mga review ng isang service provider.",
  "The person you book, or who books you:": "Ang bino-book mo, o ang nagbo-book sa iyo:",
  "your name and what you wrote. Mobile numbers are shared only after the booking is accepted, and so is the client's exact address.":
    "ang pangalan mo at ang isinulat mo. Ibinabahagi lang ang mobile number kapag natanggap na ang booking, pati ang eksaktong address ng client.",
  "The person you message:": "Ang kausap mo sa mensahe:",
  "your messages. If one of you reports the conversation, admins can read its last 20 messages up to the report.":
    "ang mga mensahe mo. Kapag ini-report ng isa sa inyo ang usapan, mababasa ng mga admin ang huling 20 mensahe bago ang report.",
  "Admins:": "Mga admin:",
  "reports, bookings and reviews, the contact details of service providers, companies and offices, and the list of accounts.":
    "ang mga report, booking at review, ang contact details ng mga service provider, kompanya at opisina, at ang listahan ng mga account.",
  "Other services we use": "Iba pang serbisyong ginagamit namin",
  "stores our database.": "ang nag-iimbak ng database namin.",
  "sends our emails. They never include a mobile number, an exact address or what a message says.":
    "ang nagpapadala ng mga email namin. Hindi kailanman kasama roon ang mobile number, eksaktong address o laman ng mensahe.",
  "tells us if a new password has leaked before. It gets five characters of a scrambled copy, never the password.":
    "ang nagsasabi kung na-leak na dati ang isang bagong password. Limang karakter lang ng naka-scramble na kopya ang natatanggap nito, hindi ang password.",
  ", only if you choose to sign in that way.":
    ", kung pipiliin mo lang mag-sign in sa ganoong paraan.",
  "checks that a person is signing in or signing up.":
    "ang tumitiyak na tao ang nagsa-sign in o nagsa-sign up.",
  "They may store information outside the Philippines.":
    "Maaaring nasa labas ng Pilipinas ang pinag-iimbakan nila.",
  Cookies: "Cookies",
  "We only use cookies the site needs: to keep you signed in, and to remember your language, which email address is waiting to be verified, and how admins set up their menu.":
    "Mga cookie lang na kailangan ng site ang ginagamit namin: para manatili kang naka-sign in, at para tandaan ang wika mo, kung aling email address ang kukumpirmahin pa, at kung paano inayos ng mga admin ang menu nila.",
  "Deleting your account": "Pagbura ng account mo",
  "We keep your information while you have an account. You can delete it yourself in {settings}. Your profile, posts and messages are removed right away, and your upcoming bookings are called off. This is what stays, without your name:":
    "Itinatago namin ang impormasyon mo habang may account ka. Ikaw mismo ang makakabura nito sa {settings}. Aalisin agad ang profile, mga post at mga mensahe mo, at makakansela ang mga paparating mong booking. Ito ang matitira, nang wala ang pangalan mo:",
  "Past bookings, for the other person's records: the kind of work, date, barangay, price and result. If you were the client, your description and address are erased.":
    "Mga dating booking, para sa talaan ng kabilang panig: ang uri ng trabaho, petsa, barangay, presyo at kinalabasan. Kung ikaw ang client, buburahin ang paglalarawan at address mo.",
  "Reviews you wrote, and the ratings you were given.":
    "Mga review na isinulat mo, at ang mga rating na ibinigay sa iyo.",
  "Reports you made or that were about you, as they were written. Those words may mention you.":
    "Mga report na ginawa mo o tungkol sa iyo, ayon sa pagkakasulat. Maaaring nabanggit ka sa mga iyon.",
  "If your service profile is suspended, or you help run the site, contact us to delete your account.":
    "Kung suspendido ang service profile mo, o tumutulong kang magpatakbo ng site, makipag-ugnayan sa amin para mabura ang account mo.",
  "If your service profile is suspended, or you help run the site, an admin has to delete your account.":
    "Kung suspendido ang service profile mo, o tumutulong kang magpatakbo ng site, admin ang kailangang magbura ng account mo.",
  "Copies in database backups last a little longer.":
    "Mas matagal nang kaunti bago mawala ang mga kopya sa database backup.",
  "Your rights": "Ang mga karapatan mo",
  "Under the Data Privacy Act of 2012 you can ask what we keep about you, have it corrected or deleted, get a copy, or object to how we use it. Most of it you can see and change in your profile.":
    "Sa ilalim ng Data Privacy Act of 2012, puwede mong itanong kung ano ang itinatago namin tungkol sa iyo, ipatama o ipabura ito, humingi ng kopya, o tumutol sa paggamit namin nito. Makikita at mababago mo ang karamihan nito sa profile mo.",
  "For anything else, write to {email}.": "Para sa iba pa, sumulat sa {email}.",
  "If you think we handled your information wrongly, you can also complain to the {commission}.":
    "Kung sa tingin mo ay mali ang paghawak namin sa impormasyon mo, puwede ka ring magreklamo sa {commission}.",
  Explore: "Tingnan",
  "Post work": "Mag-post",
  "How it works": "Paano gamitin",
  Account: "Account",
  "An independent project. It is not an official website of the municipal government.":
    "Hiwalay na proyekto ito. Hindi ito opisyal na website ng pamahalaang bayan.",
  "Back to top": "Bumalik sa itaas",
  "Browse jobs": "Tingnan ang mga trabaho",
  Home: "Home",
  Main: "Pangunahin",
  "Get started": "Magsimula",
  "Open menu": "Buksan ang menu",
  Menu: "Menu",
  "Close menu": "Isara ang menu",
  unread: "hindi pa nababasa",
  "Saving…": "Sine-save…",
  "Hide password": "Itago ang password",
  "Show password": "Ipakita ang password",
  "Caps Lock is on.": "Naka-on ang Caps Lock.",
  Roles: "Papel",
  "Your work": "Trabaho mo",
  "How will you use E-Trabaho?": "Paano mo gagamitin ang E-Trabaho?",
  "Pick all that fit. You can change this later from your profile.":
    "Piliin ang lahat ng angkop. Mababago mo ito mamaya sa profile mo.",
  "Hire people": "Kumuha ng gagawa",
  "Find a carpenter, tutor or cleaner nearby and book them.":
    "Maghanap ng karpintero, tutor o tagalinis na malapit at i-book sila.",
  "Offer my services": "Mag-alok ng serbisyo",
  "Get booked for the work you do. You can still hire others.":
    "Ma-book para sa trabahong ginagawa mo. Puwede ka pa ring kumuha ng iba.",
  "Posting for a business or government office?":
    "Magpo-post para sa negosyo o opisina ng gobyerno?",
  "Post job openings for a business.": "Mag-post ng mga bakanteng trabaho sa negosyo.",
  "Post government openings.": "Mag-post ng mga bakanteng trabaho sa gobyerno.",
  "An admin approves it first.": "Aaprubahan muna ito ng admin.",
  "Choose at least one to continue.": "Pumili ng kahit isa para magpatuloy.",
  "About you and the office": "Tungkol sa iyo at sa opisina",
  "You'll be its first member. Add staff after it's approved.":
    "Ikaw ang unang miyembro nito. Magdagdag ng staff kapag naaprubahan na.",
  "This is how people will know you on the site.":
    "Ganito ka makikilala ng mga tao sa site.",
  "Your name": "Pangalan mo",
  "Where you live, or where the office is.":
    "Kung saan ka nakatira, o kung nasaan ang opisina.",
  "Shared only after a booking is accepted.":
    "Ibabahagi lang kapag natanggap na ang booking.",
  "Tell clients about your work": "Ikuwento sa mga client ang trabaho mo",
  "Shown on every offer you post. Only your work and its kinds are needed now.":
    "Makikita sa bawat alok na ipo-post mo. Ang trabaho mo at ang uri nito lang ang kailangan ngayon.",
  "What work do you do?": "Ano ang trabaho mo?",
  "For example: Carpenter, roofs and cabinets":
    "Halimbawa: Karpintero, bubong at cabinet",
  "About your work": "Tungkol sa trabaho mo",
  "Optional. What you're good at, tools you bring, areas you cover.":
    "Opsyonal. Kung saan ka magaling, mga gamit na dala mo, at mga lugar na inaabot mo.",
  "Years of experience": "Ilang taon nang karanasan",
  "Optional.": "Opsyonal.",
  Back: "Bumalik",
  "Send for approval": "Ipadala para maaprubahan",
  "Finish setup": "Tapusin ang setup",
  Continue: "Magpatuloy",
  "Step {step} of {total}": "Hakbang {step} sa {total}",
  "(done)": "(tapos na)",
  "One account, both sides": "Isang account, magkabilang panig",
  "Plenty of people here do both: hire a plumber one week, take a carpentry job the next. Every account can hire; offering services adds a profile clients can book.":
    "Marami rito ang pareho ang ginagawa: kukuha ng tubero ngayong linggo, tatanggap ng trabahong karpintero sa susunod. Puwedeng kumuha ng gagawa ang bawat account; kapag nag-alok ka ng serbisyo, magkakaroon ka ng profile na mabu-book ng mga client.",
  "Who sees this": "Sino ang makakakita nito",
  "Your name and barangay show on your posts and messages. Your number stays hidden until you accept a booking, or one you made is accepted.":
    "Makikita ang pangalan at barangay mo sa mga post at mensahe mo. Nakatago ang number mo hanggang tumanggap ka ng booking, o may tumanggap ng booking mo.",
  "Your week, as a building": "Ang linggo mo, bilang gusali",
  "Each window is a time you're free: open one and clients come by. The tree grows with your years of experience. Payment is between you and the client, outside the site.":
    "Bawat bintana ay oras na libre ka: buksan ang isa at may darating na client. Lumalaki ang puno ayon sa taon ng karanasan mo. Kayo ng client ang bahala sa bayad, hindi dito sa site.",
  "Before it can post": "Bago ito makapag-post",
  "An admin checks every company and LGU office. You'll see its status on your dashboard, with a note if anything needs fixing.":
    "Tinitingnan ng admin ang bawat kompanya at opisina ng LGU. Makikita mo ang status nito sa dashboard mo, may kasamang paalala kung may dapat ayusin.",
  "LGU office": "Opisina ng LGU",
  Company: "Kompanya",
  "Your work here": "Trabaho mo rito",
  Approve: "Aprubahan",
  Decline: "Tanggihan",
  "What to fix": "Ano ang aayusin",
  "They will see this.": "Makikita nila ito.",
  "Company name": "Pangalan ng kompanya",
  "Office name": "Pangalan ng opisina",
  "Waiting for approval": "Hinihintay ang pag-apruba",
  Approved: "Naaprubahan",
  Declined: "Tinanggihan",
  Suspended: "Suspendido",
  "Use {n} characters or fewer.": "Hanggang {n} karakter lang.",
  "Enter the barangay.": "Ilagay ang barangay.",
  "Enter a Philippine number, like 0917 123 4567.":
    "Maglagay ng number sa Pilipinas, gaya ng 0917 123 4567.",
  "Enter your name.": "Ilagay ang pangalan mo.",
  "Pick fewer.": "Bawasan ang pinili.",
  "Enter a whole number.": "Maglagay ng buong bilang.",
  "Enter 0 or more.": "Maglagay ng 0 o higit pa.",
  "Enter 80 or less.": "Maglagay ng 80 o mas mababa.",
  "Pick from the times shown.": "Pumili sa mga oras na ipinapakita.",
  "Say what work you do.": "Sabihin kung ano ang trabaho mo.",
  "Enter the company name.": "Ilagay ang pangalan ng kompanya.",
  "Enter the office name.": "Ilagay ang pangalan ng opisina.",
  "Choose an account type.": "Pumili ng uri ng account.",
  "Enter the name.": "Ilagay ang pangalan.",
  "Say what they need to fix.": "Sabihin kung ano ang dapat nilang ayusin.",
  "Just looking?": "Tumitingin lang?",
  "Posts for local services are open for anyone to read.":
    "Puwedeng basahin ng kahit sino ang mga post para sa lokal na serbisyo.",
  "See the job board": "Tingnan ang job board",
  "Confirm your email": "Kumpirmahin ang email mo",
  "Open the link we send you.": "Buksan ang link na ipadadala namin.",
  "Choose how you'll use it": "Piliin kung paano mo ito gagamitin",
  "Hire people, offer your services, or both. Companies and LGU offices are approved by an admin first.":
    "Kumuha ng gagawa, mag-alok ng serbisyo, o pareho. Aaprubahan muna ng admin ang mga kompanya at opisina ng LGU.",
  "Your name, barangay and contact number.":
    "Ang pangalan, barangay at contact number mo.",
  "What comes next": "Ano ang susunod",
  "Current password": "Kasalukuyang password",
  "New password": "Bagong password",
  "At least 8 characters.": "Hindi bababa sa 8 karakter.",
  "Confirm new password": "Ulitin ang bagong password",
  "Changing password…": "Pinapalitan ang password…",
  "Change password": "Palitan ang password",
  "Delete my account": "Burahin ang account ko",
  "Your profile, posts and messages are removed, for everyone.":
    "Aalisin ang profile, mga post at mga mensahe mo, para sa lahat.",
  "Your upcoming bookings are called off, and we email the other person.":
    "Makakansela ang mga paparating mong booking, at i-e-email namin ang kabilang panig.",
  "Past bookings stay with the other person, without your name, number or address.":
    "Mananatili sa kabilang panig ang mga dating booking, nang wala ang pangalan, number o address mo.",
  "Reviews you wrote stay, without your name.":
    "Mananatili ang mga review na isinulat mo, nang wala ang pangalan mo.",
  "Your password": "Password mo",
  "You don't have a password, so this only works within 15 minutes of signing in.":
    "Wala kang password, kaya gagana lang ito sa loob ng 15 minuto pagkatapos mong mag-sign in.",
  "I understand this can't be undone.": "Nauunawaan kong hindi na ito mababawi.",
  "Deleting…": "Binubura…",
  "Delete for good": "Burahin nang tuluyan",
  "Keep my account": "Huwag burahin",
  Email: "Email",
  "Sending link…": "Ipinapadala ang link…",
  "Send another link": "Magpadala ulit ng link",
  "Send reset link": "Ipadala ang link",
  "Sending…": "Ipinapadala…",
  "Send a new link": "Magpadala ng bagong link",
  "Save new password": "I-save ang bagong password",
  "Forgot password?": "Nakalimutan ang password?",
  "Keep me signed in": "Panatilihin akong naka-sign in",
  "Signing in…": "Nagsa-sign in…",
  "At least 8 characters, and not found in known data breaches.":
    "Hindi bababa sa 8 karakter, at hindi kasama sa mga kilalang na-leak na password.",
  "{n} more character needed.": "Kulang pa ng {n} karakter.",
  "{n} more characters needed.": "Kulang pa ng {n} karakter.",
  "Long enough. Next we check it for data breaches.":
    "Sapat na ang haba. Susunod naming titingnan kung na-leak na ito.",
  "Creating account…": "Ginagawa ang account…",
  "This device": "Ang device na ito",
  "Active now": "Aktibo ngayon",
  "Last active {when}": "Huling aktibo {when}",
  "Signing out…": "Nagsa-sign out…",
  "Sign out": "Mag-sign out",
  "Sign out of all other devices": "Mag-sign out sa lahat ng ibang device",
  "You're not signed in anywhere else.": "Hindi ka naka-sign in sa iba pang device.",
  "Redirecting…": "Inililipat ka…",
  "Continue with {name}": "Magpatuloy gamit ang {name}",
  or: "o",
  "All posts": "Lahat ng post",
  Offered: "Inaalok",
  Needed: "Kailangan",
  "Work around town, posted in one place.": "Mga trabaho sa bayan, nasa iisang lugar.",
  "Search posts": "Maghanap ng post",
  "Work, name or place": "Trabaho, pangalan o lugar",
  "Offered or needed": "Inaalok o kailangan",
  "{n} post. Company and LGU jobs are coming later.":
    "{n} post. Susunod ang mga trabaho sa kompanya at LGU.",
  "{n} posts. Company and LGU jobs are coming later.":
    "{n} post. Susunod ang mga trabaho sa kompanya at LGU.",
  "The board is empty.": "Wala pang laman ang board.",
  "Be the first: say what you need done, or what work you can do.":
    "Mauna ka na: sabihin kung ano ang kailangan mong ipagawa, o kung anong trabaho ang kaya mo.",
  "Write the first post": "Isulat ang unang post",
  "No posts match.": "Walang tugmang post.",
  "Show all posts": "Ipakita ang lahat ng post",
  "Offer to help": "Mag-alok ng tulong",
  "Say how you can help and when you're free. Only they can read it.":
    "Sabihin kung paano ka makakatulong at kung kailan ka libre. Siya lang ang makakabasa nito.",
  "Send offer": "Ipadala ang alok",
  "Link copied": "Nakopya na ang link",
  Share: "I-share",
  Print: "I-print",
  "Posted by": "Nag-post",
  Price: "Presyo",
  "View post": "Tingnan ang post",
  "I need help": "Kailangan ko ng tulong",
  "Service providers offer, you pick one.":
    "Mag-aalok ang mga service provider, pipili ka ng isa.",
  "I offer a service": "Nag-aalok ako ng serbisyo",
  "Clients book you from the post.": "Mabu-book ka ng mga client mula sa post.",
  "What are you posting?": "Ano ang ipo-post mo?",
  Title: "Pamagat",
  "For example: Roof and gutter repair": "Halimbawa: Pagkumpuni ng bubong at alulod",
  "For example: Carpenter to fix a roof": "Halimbawa: Karpinterong mag-aayos ng bubong",
  "Choose one": "Pumili ng isa",
  "What do you offer?": "Ano ang inaalok mo?",
  "What do you need done?": "Ano ang kailangan mong ipagawa?",
  Details: "Mga detalye",
  "Optional. One per line, like the jobs you take and the tools you bring.":
    "Opsyonal. Isa bawat linya, gaya ng mga trabahong tinatanggap mo at mga gamit na dala mo.",
  "Optional. One per line, like the size of the job and what to bring.":
    "Opsyonal. Isa bawat linya, gaya ng laki ng trabaho at kung ano ang dapat dalhin.",
  "Price in pesos": "Presyo sa piso",
  "Optional. Leave it empty to agree on it later.":
    "Opsyonal. Iwanang blangko kung pag-uusapan pa.",
  "Price is": "Ang presyo ay",
  "About the price": "Tungkol sa presyo",
  "Optional. For example: Materials are paid for separately.":
    "Opsyonal. Halimbawa: Hiwalay ang bayad sa materyales.",
  "Don't put your exact address in a post.":
    "Huwag ilagay ang eksaktong address mo sa post.",
  "Last day": "Huling araw",
  "Optional. The post leaves the board after it.":
    "Opsyonal. Mawawala sa board ang post pagkatapos nito.",
  "When can someone come?": "Kailan puwedeng pumunta?",
  "Optional. Pick any that work for you.": "Opsyonal. Piliin ang lahat ng puwede sa iyo.",
  "Anyone can read the post, with your name and barangay. Your contact number is never shown on it.":
    "Mababasa ng kahit sino ang post, kasama ang pangalan at barangay mo. Hindi kailanman ipapakita rito ang contact number mo.",
  "Posting…": "Ipino-post…",
  "Post it": "I-post",
  "Send a booking request with the day you need.":
    "Magpadala ng booking request para sa araw na kailangan mo.",
  "Once they accept, you'll see their number.":
    "Kapag tinanggap niya, makikita mo ang number niya.",
  "Pay them directly when the work is done.":
    "Direkta siyang bayaran kapag tapos na ang trabaho.",
  "Service providers offer to help here.":
    "Dito nag-aalok ng tulong ang mga service provider.",
  "The person who posted picks one and books them.":
    "Pipili ng isa ang nag-post at ibu-book ito.",
  "They're paid directly when the work is done.":
    "Direkta silang babayaran kapag tapos na ang trabaho.",
  ", posted {day}": ", na-post noong {day}",
  "When to come": "Kailan pupunta",
  "What I can do": "Mga kaya kong gawin",
  "About the work": "Tungkol sa trabaho",
  "Open until {day}": "Bukas hanggang {day}",
  "Service offered": "Inaalok na serbisyo",
  "Service needed": "Kailangang serbisyo",
  "To be agreed": "Pag-uusapan",
  "Choose one.": "Pumili ng isa.",
  "Write a title.": "Maglagay ng pamagat.",
  "Describe the work.": "Ilarawan ang trabaho.",
  "Use 150 characters or fewer per line.": "Hanggang 150 karakter lang bawat linya.",
  "Use 10 lines or fewer.": "Hanggang 10 linya lang.",
  "Choose a date.": "Pumili ng petsa.",
  "Choose today or a later date.": "Piliin ang araw na ito o mas huli pa.",
  "Choose a date within {n} days.": "Pumili ng petsa sa loob ng {n} araw.",
  "Write a short message.": "Sumulat ng maikling mensahe.",
  "The roof leaked all night.": "Magdamag na tumulo ang bubong.",
  "Aling Nena posts that she needs a carpenter. Mang Tonyo has posted that he fixes roofs. They agree on the price and schedule between themselves.":
    "Nag-post si Aling Nena na kailangan niya ng karpintero. Nag-post naman si Mang Tonyo na nag-aayos siya ng bubong. Silang dalawa ang nagkasundo sa presyo at iskedyul.",
  "Local services": "Mga lokal na serbisyo",
  "The hardware store is hiring.": "Naghahanap ng tauhan ang hardware.",
  "Nena's child Jo applies to be a cashier online, and follows the application from an account: sent, in review, interview.":
    "Nag-apply online ang anak ni Nena na si Jo bilang kahera, at sinusubaybayan ang application sa account: naipadala, nirerepaso, interview.",
  "Company jobs are coming later": "Susunod ang mga trabaho sa kompanya",
  "There is an opening at the munisipyo.": "May bakante sa munisipyo.",
  "The post lists which documents to bring, where to submit them and the deadline. Their neighbor Ramil fills an envelope and goes in person.":
    "Nakalista sa post kung anong dokumento ang dadalhin, saan ipapasa at hanggang kailan. Pinuno ng kapitbahay nilang si Ramil ang isang sobre at personal na pumunta.",
  "LGU jobs are coming later": "Susunod ang mga trabaho sa LGU",
  "The roof holds.": "Hindi na tumulo ang bubong.",
  "Jo has an interview, Ramil's envelope is in, and it can rain all it wants. Tomorrow the board has new posts.":
    "May interview na si Jo, naipasa na ang sobre ni Ramil, at umulan man nang umulan. Bukas, may mga bagong post na naman sa board.",
  "One day in town": "Isang araw sa bayan",
  "An example day. The people are made up.":
    "Halimbawa lang ito. Hindi totoong tao ang mga nabanggit.",
  "Offer or hire": "Mag-alok o kumuha",
  "Post the work you can do, or the help you need at home. You agree on the price and schedule directly.":
    "I-post ang trabahong kaya mo, o ang tulong na kailangan mo sa bahay. Kayo mismo ang mag-uusap sa presyo at iskedyul.",
  "Coming later": "Susunod pa",
  "Company jobs": "Trabaho sa kompanya",
  "Openings from businesses in and around town. Companies can register now, so an admin can approve them first.":
    "Mga bakante sa mga negosyo sa bayan at karatig-lugar. Puwede nang magparehistro ang mga kompanya para maaprubahan muna ng admin.",
  "LGU jobs": "Trabaho sa LGU",
  "Openings at the municipal government. Offices can register now, so an admin can approve them first.":
    "Mga bakante sa pamahalaang bayan. Puwede nang magparehistro ang mga opisina para maaprubahan muna ng admin.",
  "Start here": "Magsimula rito",
  "Message to {name}": "Mensahe kay {name}",
  "Only you and {name} can read this.": "Ikaw at si {name} lang ang makakabasa nito.",
  Send: "Ipadala",
  "{name} can't get messages right now.":
    "Hindi makakatanggap ng mensahe ngayon si {name}.",
  "You can't send messages while your service profile is suspended.":
    "Hindi ka makakapagpadala ng mensahe habang suspendido ang service profile mo.",
  "Complete your profile before you write to someone.":
    "Kumpletuhin muna ang profile mo bago sumulat sa iba.",
  "Write a message.": "Sumulat ng mensahe.",
  Posts: "Mga post",
  Profile: "Profile",
  "Hiring someone": "Pagkuha ng gagawa",
  "People you booked": "Mga na-book mo",
  "Account menu": "Menu ng account",
  More: "Iba pa",
  Close: "Isara",
  "Pick all that fit. Clients can search by these.":
    "Piliin ang lahat ng angkop. Mahahanap ka ng mga client gamit ang mga ito.",
  "Shared with a provider only after they accept your booking.":
    "Ibabahagi lang sa provider kapag tinanggap na niya ang booking mo.",
  "Save details": "I-save ang mga detalye",
  "As a client": "Bilang client",
  "As a service provider": "Bilang service provider",
  "Taking new work": "Tumatanggap ng bagong trabaho",
  "Turn this off when you're busy. Clients won't find you in searches, but your offers stay saved.":
    "I-off ito kapag abala ka. Hindi ka makikita ng mga client sa paghahanap, pero mananatiling naka-save ang mga alok mo.",
  "Save service profile": "I-save ang service profile",
  "Start offering services": "Magsimulang mag-alok ng serbisyo",
  "When are you usually free?": "Kailan ka karaniwang libre?",
  "Shown on all your offers. Clients can still ask about other times.":
    "Makikita sa lahat ng alok mo. Puwede pa ring magtanong ang mga client ng ibang oras.",
  "All day": "Buong araw",
  "Not free": "Hindi libre",
  "Block {name}? We won't tell them.":
    "I-block si {name}? Hindi namin sasabihin sa kanya.",
  "Yes, block": "Oo, i-block",
  "Go back": "Bumalik",
  Unblock: "I-unblock",
  "Let you and {name} book and message each other again?":
    "Hayaan ulit kayo ni {name} na mag-book at magmensahe sa isa't isa?",
  "Yes, unblock": "Oo, i-unblock",
  Note: "Tala",
  "Optional. Only admins can read it.": "Opsyonal. Mga admin lang ang makakabasa nito.",
  "Action taken": "May ginawang aksyon",
  "No action needed": "Hindi kailangan ng aksyon",
  "Your report is sent. An admin will look at it. We won't tell {name}.":
    "Naipadala na ang report mo. Titingnan ito ng admin. Hindi namin sasabihin kay {name}.",
  "What's wrong?": "Ano ang problema?",
  "Choose a reason": "Pumili ng dahilan",
  "What happened?": "Ano ang nangyari?",
  "Only admins can read this.": "Mga admin lang ang makakabasa nito.",
  "Also block {name}": "I-block din si {name}",
  "Send report": "Ipadala ang report",
  "Scam, or a problem with payment": "Panloloko, o problema sa bayad",
  "Rude, threatening or harassing": "Bastos, nananakot o nanggugulo",
  "Unsafe or dangerous": "Hindi ligtas o mapanganib",
  "Fake profile or false information": "Pekeng profile o maling impormasyon",
  Spam: "Spam",
  "Something else": "Iba pa",
  "Choose a reason.": "Pumili ng dahilan.",
  "Say what happened.": "Sabihin kung ano ang nangyari.",
  "{name} wants to book you": "Gusto kang i-book ni {name}",
  "{work}, in {barangay}. Accept or decline it on your dashboard.":
    "{work}, sa {barangay}. Tanggapin o tanggihan ito sa dashboard mo.",
  "Answer the request": "Sagutin ang request",
  "{name} accepted your booking": "Tinanggap ni {name} ang booking mo",
  "{work}. Their contact number is now on your bookings page.":
    "{work}. Makikita na ang contact number niya sa page ng mga booking mo.",
  "Your post is off the job board; you can put it back if you need more people.":
    "Wala na sa job board ang post mo; puwede mo itong ibalik kung kailangan mo pa ng iba.",
  "See your booking": "Tingnan ang booking mo",
  "{name} can't take your booking": "Hindi matatanggap ni {name} ang booking mo",
  "{work}. You can ask someone else.": "{work}. Puwede kang humiling sa iba.",
  "{name} cancelled a booking": "Kinansela ni {name} ang isang booking",
  "{work}, in {barangay}. You don't need to do anything.":
    "{work}, sa {barangay}. Wala kang kailangang gawin.",
  "Open your dashboard": "Buksan ang dashboard mo",
  "{name} cancelled your booking": "Kinansela ni {name} ang booking mo",
  "Your post is on the job board, so others can offer to help.":
    "Nasa job board ang post mo, kaya puwedeng mag-alok ng tulong ang iba.",
  "If you still need help, you can ask someone else.":
    "Kung kailangan mo pa ng tulong, puwede kang humiling sa iba.",
  "{name} marked your job as done": "Minarkahan ni {name} na tapos na ang trabaho mo",
  "{work}. You can now review them.": "{work}. Puwede mo na siyang i-review.",
  "Leave a review": "Mag-iwan ng review",
  "{name} marked your booking as done": "Minarkahan ni {name} na tapos na ang booking mo",
  "{work}. You can now review their work.":
    "{work}. Puwede mo nang i-review ang trabaho niya.",
  "{name} says you didn't come": "Sabi ni {name}, hindi ka dumating",
  "{work}, in {barangay}. If you did, say so on your dashboard within {n} days. Otherwise it stays on record as a no-show.":
    "{work}, sa {barangay}. Kung dumating ka, sabihin ito sa dashboard mo sa loob ng {n} araw. Kung hindi, mananatili sa talaan na hindi ka dumating.",
  "{name} says they did come": "Sabi ni {name}, dumating siya",
  "{work}. The booking is now marked as done, so you can review what happened.":
    "{work}. Nakamarka nang tapos ang booking, kaya puwede mong i-review ang nangyari.",
  "Not usually free all day on {day}s. You can still ask.":
    "Karaniwang hindi libre nang buong araw tuwing {day}. Puwede ka pa ring magtanong.",
  "Not usually free on {day} mornings. You can still ask.":
    "Karaniwang hindi libre tuwing {day} ng umaga. Puwede ka pa ring magtanong.",
  "Not usually free on {day} afternoons. You can still ask.":
    "Karaniwang hindi libre tuwing {day} ng hapon. Puwede ka pa ring magtanong.",
  "What they do": "Ginagawa niya",
  "Other work": "Ibang trabaho",
  "For example: Fix a leaking roof over the kitchen, about 2 square meters.":
    "Halimbawa: Ayusin ang tumutulong bubong sa kusina, mga 2 metro kuwadrado.",
  Date: "Petsa",
  Time: "Oras",
  "Exact address": "Eksaktong address",
  "Optional. Shown only after they accept.":
    "Opsyonal. Makikita lang kapag tinanggap na niya.",
  "Your offer in pesos": "Alok mong bayad sa piso",
  "Optional. You pay them directly, outside the site.":
    "Opsyonal. Direkta mo siyang babayaran, hindi dito sa site.",
  "Send request": "Ipadala ang request",
  "Message: {about}": "Mensahe: {about}",
  Message: "Magmensahe",
  "Cancel booking": "Kanselahin ang booking",
  "Cancel this booking? You can't undo this.":
    "Kakanselahin ang booking na ito? Hindi mo na ito mababawi.",
  "Yes, cancel": "Oo, kanselahin",
  "They didn't come": "Hindi siya dumating",
  "Report that they didn't come? We'll email them, and they can answer. You can't undo this.":
    "I-report na hindi siya dumating? Mag-e-email kami sa kanya, at makakasagot siya. Hindi mo na ito mababawi.",
  "Yes, report it": "Oo, i-report",
  "I did come": "Dumating ako",
  "Mark this job as done? You and the client can then review each other. You can't undo this.":
    "Markahang tapos ang trabahong ito? Puwede na ninyong i-review ng client ang isa't isa pagkatapos. Hindi mo na ito mababawi.",
  "Yes, I came": "Oo, dumating ako",
  "Mark as done": "Markahang tapos",
  "Is all the work done? You can't undo this.":
    "Tapos na ba ang lahat ng trabaho? Hindi mo na ito mababawi.",
  "Yes, it's done": "Oo, tapos na",
  "Not yet": "Hindi pa",
  "You haven't booked anyone yet. Find someone, tell them what you need, and their answer shows up here.":
    "Wala ka pang na-book. Maghanap ng gagawa, sabihin ang kailangan mo, at lalabas dito ang sagot niya.",
  Current: "Kasalukuyan",
  Earlier: "Mga nauna",
  Today: "Ngayon",
  "Date has passed": "Lampas na ang petsa",
  "Cancelled by them": "Kinansela niya",
  "If plans changed, ask {name} to cancel.":
    "Kung nagbago ang plano, sabihan si {name} na magkansela.",
  "If they don't come, you can report it here tomorrow.":
    "Kung hindi siya dumating, puwede mo itong i-report dito bukas.",
  "Your help comes today": "Darating ngayon ang tutulong sa iyo",
  "{n} job to mark as done": "{n} trabahong mamarkahang tapos",
  "{n} jobs to mark as done": "{n} trabahong mamarkahang tapos",
  "Hello, {name}": "Kumusta, {name}",
  "Next: {work} with {name}, {day}.": "Susunod: {work}, {name}, {day}.",
  "a former member": "dating miyembro",
  today: "ngayong araw",
  "{n} request waiting for an answer.": "{n} request ang naghihintay ng sagot.",
  "{n} requests waiting for an answer.": "{n} request ang naghihintay ng sagot.",
  "You have nobody booked right now.": "Wala kang naka-book ngayon.",
  "What do you need help with?": "Saan mo kailangan ng tulong?",
  "e.g. plumber": "hal. tubero",
  "Is the work done?": "Tapos na ba ang trabaho?",
  "Coming up": "Mga paparating",
  "Accepted bookings": "Mga tinanggap na booking",
  Waiting: "Naghihintay",
  "Not answered yet": "Hindi pa nasasagot",
  "Jobs done": "Mga natapos",
  "Marked as completed": "Minarkahang tapos",
  "Your rating": "Rating mo",
  "From {reviews}": "Mula sa {reviews}",
  "{n} review": "{n} review",
  "{n} reviews": "{n} review",
  "Your next seven days": "Ang susunod mong pitong araw",
  "All bookings": "Lahat ng booking",
  "When a service provider accepts, the job and their contact number show up at the top of this page.":
    "Kapag may tumanggap na service provider, lalabas sa itaas ng page na ito ang trabaho at ang contact number niya.",
  "Waiting for an answer": "Naghihintay ng sagot",
  "No requests are waiting right now.": "Walang naghihintay na request ngayon.",
  "Declined or cancelled": "Tinanggihan o nakansela",
  "These service providers can't come. You can ask someone else.":
    "Hindi makakapunta ang mga service provider na ito. Puwede kang humiling sa iba.",
  "Review their work": "I-review ang trabaho nila",
  "Your review helps other clients choose.":
    "Nakakatulong ang review mo sa pagpili ng ibang client.",
  "Book your first job": "Mag-book sa unang pagkakataon",
  "Pick a service provider": "Pumili ng service provider",
  "Tell them what you need and when": "Sabihin kung ano ang kailangan mo at kailan",
  "Wait for them to accept": "Hintaying tanggapin niya",
  "Taking work now": "Tumatanggap ng trabaho ngayon",
  "See everyone": "Tingnan ang lahat",
  "Service providers can review you after a job is completed.":
    "Puwede kang i-review ng mga service provider kapag tapos na ang trabaho.",
  "{years} of experience": "{years} nang karanasan",
  "Pick your kinds of work, so searches find you":
    "Piliin ang mga uri ng trabaho mo, para mahanap ka",
  "Add your usual free times": "Idagdag ang karaniwang libre mong oras",
  "Describe your work": "Ilarawan ang trabaho mo",
  "Add your years of experience": "Idagdag kung ilang taon na ang karanasan mo",
  "{n} request to answer": "{n} request na sasagutin",
  "{n} requests to answer": "{n} request na sasagutin",
  "You have a job today": "May trabaho ka ngayon",
  "Next job: {work} in {barangay}, {day}.":
    "Susunod na trabaho: {work} sa {barangay}, {day}.",
  "You have no jobs coming up.": "Wala kang paparating na trabaho.",
  Requests: "Mga request",
  "When you accept, you and the client can see each other's contact number.":
    "Kapag tinanggap mo, makikita ninyo ng client ang contact number ng isa't isa.",
  "Accepted jobs": "Mga tinanggap na trabaho",
  "Change free times": "Baguhin ang libreng oras",
  "Needs your attention": "Kailangan ng pansin mo",
  "Nothing to do right now. When a client asks to book you, it shows up here.":
    "Wala kang kailangang gawin ngayon. Kapag may client na gustong mag-book sa iyo, lalabas ito rito.",
  "Your numbers": "Ang mga numero mo",
  "Offers you posted on the job board": "Mga alok na ipinost mo sa job board",
  "More options": "Iba pang opsyon",
  "Did you come?": "Dumating ka ba?",
  "The client says you didn't come to these. If you don't answer, admins see it as a no-show.":
    "Sabi ng client, hindi ka dumating sa mga ito. Kung hindi ka sasagot, makikita ng mga admin na hindi ka sumipot.",
  "Jobs you accept are listed here by date.":
    "Nakalista rito ayon sa petsa ang mga trabahong tinanggap mo.",
  "Review your clients": "I-review ang mga client mo",
  "Other service providers see their rating when they ask for work.":
    "Nakikita ng ibang service provider ang rating nila kapag nag-request sila.",
  "Cancelled jobs": "Mga nakanselang trabaho",
  "The client cancelled these after you accepted.":
    "Kinansela ng client ang mga ito matapos mong tanggapin.",
  "Finish your profile": "Tapusin ang profile mo",
  "Clients see these before they book you.": "Nakikita ito ng mga client bago ka i-book.",
  "Edit profile": "I-edit ang profile",
  "Latest reviews": "Mga pinakabagong review",
  "Clients can review you after a job is completed.":
    "Puwede kang i-review ng mga client kapag tapos na ang trabaho.",
  "Look for work": "Maghanap ng trabaho",
  "See who needs help on the job board.":
    "Tingnan sa job board kung sino ang nangangailangan ng tulong.",
  "Open job board": "Buksan ang job board",
  "No price agreed yet": "Wala pang napagkasunduang presyo",
  "Call {name}, {number}": "Tawagan si {name}, {number}",
  "the client": "ang client",
  "Client rating:": "Rating ng client:",
  "no reviews yet": "wala pang review",
  "former member": "dating miyembro",
  "Waiting for the client to mark this as done. You can do it from {day}.":
    "Hinihintay pang markahan ito ng client na tapos na. Puwede mo itong gawin mula {day}.",
  "You can answer until {day}.": "Puwede kang sumagot hanggang {day}.",
  "Cancel this job? We'll email the client. You can't undo this.":
    "Kakanselahin ang trabahong ito? Mag-e-email kami sa client. Hindi mo na ito mababawi.",
  "You already have a job at this time.": "May trabaho ka na sa oras na ito.",
  "Decline this request? You can't undo this.":
    "Tatanggihan ang request na ito? Hindi mo na ito mababawi.",
  "Yes, decline: {about}": "Oo, tanggihan: {about}",
  "Yes, decline": "Oo, tanggihan",
  "Accept: {about}": "Tanggapin: {about}",
  Accept: "Tanggapin",
  "Decline: {about}": "Tanggihan: {about}",
  "Leave a review for {name}": "Mag-iwan ng review kay {name}",
  "How was {name}?": "Kumusta si {name}?",
  "{rating} out of 5": "{rating} sa 5",
  Comment: "Komento",
  "Optional. You can't change your review later.":
    "Opsyonal. Hindi mo na mababago ang review mo pagkatapos.",
  "Send review": "Ipadala ang review",
  "Stop taking work": "Tumigil muna",
  "Start taking work": "Tumanggap ulit",
  "Nothing booked": "Walang naka-book",
  Job: "Trabaho",
  Request: "Request",
  "Free morning": "Libre sa umaga",
  "Free afternoon": "Libre sa hapon",
  "{n} request": "{n} request",
  "{n} requests": "{n} request",
  "{n} job": "{n} trabaho",
  "{n} jobs": "{n} trabaho",
  Free: "Libre",
  Mon: "Lun",
  Monday: "Lunes",
  Tue: "Mar",
  Tuesday: "Martes",
  Wed: "Miy",
  Wednesday: "Miyerkules",
  Thu: "Huw",
  Thursday: "Huwebes",
  Fri: "Biy",
  Friday: "Biyernes",
  Sat: "Sab",
  Saturday: "Sabado",
  Sun: "Lin",
  Sunday: "Linggo",
  "For the whole job": "Para sa buong trabaho",
  "Per hour": "Kada oras",
  "Per day": "Kada araw",
  "Per load": "Kada karga",
  Accepted: "Tinanggap",
  Cancelled: "Nakansela",
  "Didn't come": "Hindi dumating",
  "Not answered in time": "Hindi nasagot sa oras",
  "{price} per job": "{price} kada trabaho",
  "{price} per hour": "{price} kada oras",
  "{price} per day": "{price} kada araw",
  "{price} per load": "{price} kada karga",
  "{rating} from {reviews}": "{rating} mula sa {reviews}",
  "Choose 1 to 5 stars.": "Pumili ng 1 hanggang 5 bituin.",
  "Enter an amount in pesos, like 700.": "Maglagay ng halaga sa piso, gaya ng 700.",
  "Say what you need done.": "Sabihin kung ano ang kailangan mong ipagawa.",
  "Choose a time.": "Pumili ng oras.",
  "That email and password don't match. Check them and try again.":
    "Hindi tugma ang email at password. Tingnan ang mga ito at subukan ulit.",
  "Your current password is incorrect.": "Mali ang kasalukuyan mong password.",
  "This link is invalid or has expired. Request a new one.":
    "Hindi valid o wala nang bisa ang link na ito. Humingi ng bago.",
  "This link has expired. Request a new one.":
    "Wala nang bisa ang link na ito. Humingi ng bago.",
  "Use at least 8 characters.": "Gumamit ng hindi bababa sa 8 karakter.",
  "This password has appeared in a known data breach. Choose a different password.":
    "Kasama ang password na ito sa mga na-leak na. Pumili ng ibang password.",
  "An account with this email already exists. Sign in instead.":
    "May account na sa email na ito. Mag-sign in na lang.",
  "Your account uses social sign-in, so it has no password to change.":
    "Social sign-in ang gamit ng account mo, kaya wala itong password na papalitan.",
  "For your security, sign in again before making this change.":
    "Para sa seguridad mo, mag-sign in ulit bago gawin ang pagbabagong ito.",
  "This account has been suspended. Contact support if you think this is a mistake.":
    "Suspendido ang account na ito. Makipag-ugnayan sa support kung sa tingin mo ay mali ito.",
  "Something went wrong on our side. Try again in a moment.":
    "May nangyaring mali sa amin. Subukan ulit maya-maya.",
  "We couldn't confirm you're not a bot. Wait for the check to finish, then try again.":
    "Hindi namin matiyak na hindi ka bot. Hintaying matapos ang pagsusuri, saka subukan ulit.",
  "Too many attempts. Try again in {n} seconds.":
    "Masyadong maraming subok. Subukan ulit pagkalipas ng {n} segundo.",
  "Too many attempts. Try again in {n} minute.":
    "Masyadong maraming subok. Subukan ulit pagkalipas ng {n} minuto.",
  "Too many attempts. Try again in {n} minutes.":
    "Masyadong maraming subok. Subukan ulit pagkalipas ng {n} minuto.",
  "If the button doesn't work, paste this link into your browser:":
    "Kung hindi gumagana ang button, i-paste ang link na ito sa browser mo:",
  "This link expires in 24 hours. If you didn't create an account, you can ignore this email.":
    "May bisa ang link na ito nang 24 na oras. Kung hindi ka gumawa ng account, huwag pansinin ang email na ito.",
  "Verify your email for {app}": "Kumpirmahin ang email mo para sa {app}",
  "Hi {name}, confirm this is your email address to finish setting up your account.":
    "Hi {name}, kumpirmahin na sa iyo ang email address na ito para matapos ang paggawa ng account mo.",
  "Confirm this is your email address to finish setting up your account.":
    "Kumpirmahin na sa iyo ang email address na ito para matapos ang paggawa ng account mo.",
  "Verify email": "Kumpirmahin ang email",
  "This link expires in 30 minutes and can be used once. If you didn't ask for a reset, your password is unchanged and you can ignore this email.":
    "May bisa ang link na ito nang 30 minuto at isang beses lang magagamit. Kung hindi ikaw ang humingi nito, hindi nabago ang password mo at huwag pansinin ang email na ito.",
  "Reset your {app} password": "Palitan ang password mo sa {app}",
  "Hi {name}, we received a request to reset your password. Choose a new one using the button below.":
    "Hi {name}, nakatanggap kami ng request na palitan ang password mo. Pumili ng bago gamit ang button sa ibaba.",
  "We received a request to reset your password. Choose a new one using the button below.":
    "Nakatanggap kami ng request na palitan ang password mo. Pumili ng bago gamit ang button sa ibaba.",
  "Hi {name}, the password for your account was just changed and other devices were signed out.":
    "Hi {name}, kapapalit lang ng password ng account mo at na-sign out ang ibang device.",
  "The password for your account was just changed and other devices were signed out.":
    "Kapapalit lang ng password ng account mo at na-sign out ang ibang device.",
  "If this was you, no action is needed. If not, reset your password now.":
    "Kung ikaw ito, wala kang kailangang gawin. Kung hindi, palitan agad ang password mo.",
  "Your {app} password was changed": "Napalitan ang password mo sa {app}",
  "Your password was changed": "Napalitan ang password mo",
  "Secure my account": "Protektahan ang account ko",
  "Your profile, posts and messages are gone, and any upcoming bookings were called off. This can't be undone.":
    "Wala na ang profile, mga post at mga mensahe mo, at nakansela ang mga paparating mong booking. Hindi na ito mababawi.",
  "Your {app} account was deleted": "Nabura na ang account mo sa {app}",
  "This is the last email about this account.":
    "Ito na ang huling email tungkol sa account na ito.",
  "Your account was deleted": "Nabura na ang account mo",
  "What we still keep": "Ang matitira sa amin",
  "You got this because of your {app} account.":
    "Natanggap mo ito dahil sa account mo sa {app}.",
  "Find and book local services in one place.":
    "Maghanap at mag-book ng mga lokal na serbisyo sa iisang lugar.",
  "Unknown device": "Hindi kilalang device",
  Browser: "Browser",
  "an unknown system": "hindi kilalang system",
  "{browser} on {system}": "{browser} sa {system}",
  "Enter your email address.": "Ilagay ang email address mo.",
  "Email addresses can't be longer than 254 characters.":
    "Hanggang 254 karakter lang ang email address.",
  "Enter a valid email address, like name@example.com.":
    "Maglagay ng tamang email address, gaya ng pangalan@example.com.",
  "This reset link is missing its token. Request a new link.":
    "Kulang ang link na ito. Humingi ng bagong link.",
  "Passwords don't match.": "Hindi magkatugma ang mga password.",
  "Tick this to go on.": "I-tsek ito para magpatuloy.",
  "Enter your current password.": "Ilagay ang kasalukuyan mong password.",
  "Choose a password that's different from your current one.":
    "Pumili ng password na iba sa kasalukuyan.",

  // Kinds of work, as they are named in the database.
  "Carpentry and construction": "Karpinterya at konstruksiyon",
  Electrical: "Elektrisyan",
  Plumbing: "Tubero",
  "Cleaning and laundry": "Paglilinis at paglalaba",
  Tutoring: "Pagtuturo",
  "Driving and delivery": "Pagmamaneho at delivery",
  "Farm and fishing work": "Pagsasaka at pangingisda",
  "Food and catering": "Pagluluto at catering",
  "Beauty and wellness": "Pagpapaganda at masahe",
  "Retail and sales": "Pagtitinda at pagbebenta",
  "Office and clerical": "Trabaho sa opisina",
  Other: "Iba pa",
};
