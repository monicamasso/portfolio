/* =====================================================================
   IDIOMAS DO SITE: PT (original), EN e ES.
   O site é escrito em português. Quando a pessoa escolhe EN ou ES, este
   arquivo troca cada texto pela tradução da lista abaixo.
   MUDOU ou CRIOU um texto no index.html? Acrescente a linha aqui:
     "texto em português": ["inglês", "espanhol"],
   O que não estiver na lista continua aparecendo em português.
   Link direto para uma marca de fora: monicamasso.com.br/?lang=en
   ===================================================================== */
(() => {
  const params = new URLSearchParams(location.search);
  const valido = (l) => ["pt", "en", "es"].includes(l);
  let guardado = "";
  try { guardado = localStorage.getItem("idioma") || ""; } catch (e) { /* segue */ }
  const lang = valido(params.get("lang")) ? params.get("lang") : valido(guardado) ? guardado : "pt";

  /* Seletor PT / EN / ES no topo */
  document.querySelectorAll(".idiomas a").forEach((a) => {
    if (a.dataset.lang === lang) a.setAttribute("aria-current", "true");
    a.addEventListener("click", (e) => {
      e.preventDefault();
      try { localStorage.setItem("idioma", a.dataset.lang); } catch (err) { /* segue */ }
      const u = new URL(location.href);
      if (a.dataset.lang === "pt") u.searchParams.delete("lang"); else u.searchParams.set("lang", a.dataset.lang);
      location.href = u.href;
    });
  });
  if (lang === "pt") return;
  const I = lang === "en" ? 0 : 1;

  const D = {
    /* abas de valores e calculadora de orçamento */
    "Tipo de serviço": ["Service type", "Tipo de servicio"],
    "Instagram": ["Instagram", "Instagram"],
    "TikTok Shop": ["TikTok Shop", "TikTok Shop"],
    "Vídeos nativos": ["Native videos", "Videos nativos"],
    "Monte o seu orçamento": ["Build your quote", "Arma tu presupuesto"],
    "Escolha e veja o": ["Choose and see the", "Elige y mira el"],
    "valor na hora": ["price instantly", "valor al instante"],
    "Qual o nicho da marca?": ["What is the brand's niche?", "¿Cuál es el nicho de la marca?"],
    "O que a sua marca precisa?": ["What does your brand need?", "¿Qué necesita tu marca?"],
    "Deseja adicionar extras?": ["Would you like to add extras?", "¿Quieres añadir extras?"],
    "Nicho": ["Niche", "Nicho"],
    "Conteúdo": ["Content", "Contenido"],
    "Voltar": ["Back", "Volver"],
    "Continuar": ["Continue", "Continuar"],
    "Seu orçamento": ["Your quote", "Tu presupuesto"],
    "Total estimado": ["Estimated total", "Total estimado"],
    "Enviar no WhatsApp": ["Send on WhatsApp", "Enviar por WhatsApp"],
    "Moda e acessórios": ["Fashion and accessories", "Moda y accesorios"],
    "Beleza e skincare": ["Beauty and skincare", "Belleza y skincare"],
    "Haircare": ["Haircare", "Haircare"],
    "Fitness e bem-estar": ["Fitness and wellness", "Fitness y bienestar"],
    "Casa, achados e presentes": ["Home, finds and gifts", "Casa, hallazgos y regalos"],
    "Pets e outros": ["Pets and others", "Mascotas y otros"],
    "Vídeos avulsos": ["Single videos", "Videos individuales"],
    "Outros tipos de conteúdo UGC": ["Other types of UGC content", "Otros tipos de contenido UGC"],
    "Leve mais, pague menos": ["Get more, pay less", "Lleva más, paga menos"],
    "Pacotes de vídeos criativos": ["Creative video packages", "Paquetes de videos creativos"],
    "Mais escolhido": ["Most popular", "Más elegido"],
    "2 vídeos criativos": ["2 creative videos", "2 videos creativos"],
    "3 vídeos criativos": ["3 creative videos", "3 videos creativos"],
    "4 vídeos criativos": ["4 creative videos", "4 videos creativos"],
    "Gravação externa": ["On-location recording", "Grabación externa"],
    "Marque se o vídeo for gravado fora do meu espaço de gravação, como: academia, loja física, piscina, etc.": ["Select if the video is recorded outside my recording space, such as: gym, physical store, pool, etc.", "Marca si el video se graba fuera de mi espacio de grabación, como: gimnasio, tienda física, piscina, etc."],
    "a partir de": ["from", "desde"],
    "formato longo": ["long format", "formato largo"],
    "até 20 segundos": ["up to 20 seconds", "hasta 20 segundos"],
    "até 90 segundos": ["up to 90 seconds", "hasta 90 segundos"],
    "até 10 vídeos": ["up to 10 videos", "hasta 10 videos"],
    "Vídeo YouTube (longa duração)": ["YouTube video (long format)", "Video de YouTube (larga duración)"],
    "Taxa de urgência (fast track)": ["Rush fee (fast track)", "Tarifa de urgencia (fast track)"],
    "Exclusividade de categoria (30 dias)": ["Category exclusivity (30 days)", "Exclusividad de categoría (30 días)"],
    "Material Bruto (raw footage)": ["Raw footage", "Material en bruto (raw footage)"],
    "Abertura alternativa para os primeiros segundos do vídeo, para testar ganchos diferentes. Mantém a mesma cena e a mesma edição do vídeo base; edições diferenciadas (como reação) têm valor adicional (consulte opções).": ["Alternative opening for the first seconds of the video, to test different hooks. Keeps the same scene and edit as the base video; different edits (such as a reaction) cost extra (ask for options).", "Apertura alternativa para los primeros segundos del video, para probar distintos ganchos. Mantiene la misma escena y la misma edición del video base; las ediciones diferenciadas (como una reacción) tienen un valor adicional (consulta las opciones)."],
    "Chamada final alternativa, gravada na mesma cena e no mesmo local do vídeo base, com outra fala. Mantém a mesma edição; edições diferenciadas têm valor adicional.": ["Alternative closing call to action, recorded in the same scene and location as the base video, with a different line. Keeps the same edit; different edits cost extra.", "Llamada final alternativa, grabada en la misma escena y el mismo lugar del video base, con otro texto. Mantiene la misma edición; las ediciones diferenciadas tienen un valor adicional."],
    "Mais 3 meses de uso da imagem em tráfego pago, além do período incluso no pacote.": ["3 more months of image use in paid traffic, beyond the period included in the package.", "3 meses más de uso de la imagen en tráfico pago, además del período incluido en el paquete."],
    "Para vídeos que exigem cenário montado. Itens que precisem ser adquiridos são cobrados à parte.": ["For videos that require a built set. Items that need to be purchased are charged separately.", "Para videos que requieren un escenario montado. Los artículos que haya que comprar se cobran aparte."],
    "Durante 30 dias, não realizo conteúdo para outras marcas da mesma categoria.": ["For 30 days, I do not create content for other brands in the same category.", "Durante 30 días, no realizo contenido para otras marcas de la misma categoría."],
    "Entrega do material sem edição final, apenas com ajuste básico de áudio e cortes de início e fim.": ["Delivery of the footage without final editing, only with basic audio adjustment and start and end trims.", "Entrega del material sin edición final, solo con ajuste básico de audio y cortes de inicio y final."],
    "Formato de longa duração": ["Long-format video", "Formato de larga duración"],
    "Gravação e edição": ["Recording and editing", "Grabación y edición"],
    "Para o canal da marca": ["For the brand's channel", "Para el canal de la marca"],
    "Um dia inteiro de gravação": ["A full day of recording", "Un día entero de grabación"],
    "Até 10 vídeos produzidos": ["Up to 10 videos produced", "Hasta 10 videos producidos"],
    "Formato objetivo, voltado a anúncios. É a opção de menor investimento entre os vídeos.": ["A straightforward format built for ads. It is the lowest-investment option among the videos.", "Formato directo, pensado para anuncios. Es la opción de menor inversión entre los videos."],
    "Exige mais produção na gravação e na edição, o que justifica a diferença de valor em relação ao ADS.": ["Requires more production in recording and editing, which accounts for the price difference compared to ADS.", "Requiere más producción en la grabación y la edición, lo que justifica la diferencia de valor frente al ADS."],
    "Sob consulta": ["On request", "A consultar"],
    "sob consulta": ["on request", "a consultar"],
    "Valor": ["Price", "Valor"],
    "A partir de": ["From", "Desde"],
    "Subtotal": ["Subtotal", "Subtotal"],
    "Adicional de nicho": ["Niche add-on", "Adicional de nicho"],
    "Vídeos de viagem têm valor sob consulta. Entre em contato pelo WhatsApp para montarmos o orçamento.": ["Travel videos are priced on request. Contact me on WhatsApp and we will put the quote together.", "Los videos de viaje tienen valor a consultar. Escríbeme por WhatsApp y armamos el presupuesto."],
    "Pedir orçamento de viagem": ["Request a travel quote", "Pedir presupuesto de viaje"],
    "Solicitar orçamento no WhatsApp": ["Request a quote on WhatsApp", "Solicitar presupuesto por WhatsApp"],
    "O valor da diária varia conforme o local, o roteiro e a edição. Entre em contato pelo WhatsApp para alinharmos os detalhes.": ["The day rate varies with location, script and editing. Contact me on WhatsApp so we can align the details.", "El valor de la jornada varía según el lugar, el guion y la edición. Escríbeme por WhatsApp para definir los detalles."],
    "Prazo de entrega:": ["Delivery time:", "Plazo de entrega:"],
    "10 dias úteis": ["10 business days", "10 días hábiles"],
    "até 3 dias úteis (taxa de urgência)": ["up to 3 business days (rush fee)", "hasta 3 días hábiles (tarifa de urgencia)"],
    "Pagamento:": ["Payment:", "Pago:"],
    "50% na contratação e 50% na entrega": ["50% on booking and 50% on delivery", "50% al contratar y 50% en la entrega"],
    "Obs.:": ["Note:", "Obs.:"],
    "este valor é uma estimativa, sujeito a alterações conforme o briefing": ["this price is an estimate and may change according to the brief", "este valor es una estimación y puede cambiar según el briefing"],
    "Especial de Verão": ["Summer special", "Especial de Verano"],
    "Verão": ["Summer", "Verano"],
    "Valor da campanha completa": ["Full campaign price", "Valor de la campaña completa"],
    "As três etapas do funil em uma só gravação, com condição especial de temporada. Menos produção, mais conteúdo para a sua campanha de verão.": ["All three funnel stages in a single recording, with a special seasonal offer. Less production, more content for your summer campaign.", "Las tres etapas del embudo en una sola grabación, con condición especial de temporada. Menos producción, más contenido para tu campaña de verano."],
    /* menu e capa */
    "Sobre": ["About", "Sobre mí"],
    "Destaques": ["Highlights", "Destacados"],
    "Trabalhos": ["Work", "Trabajos"],
    "Formatos": ["Formats", "Formatos"],
    "Investimento": ["Rates", "Inversión"],
    "Contato": ["Contact", "Contacto"],
    "Menu principal": ["Main menu", "Menú principal"],
    "Abrir menu": ["Open menu", "Abrir menú"],
    "Fechar menu": ["Close menu", "Cerrar menú"],
    "Mônica Masso, creator. Ir para o início": ["Mônica Masso, creator. Back to top", "Mônica Masso, creator. Ir al inicio"],
    "Números do meu trabalho": ["My numbers", "Mis números"],
    "vídeos entregues": ["videos delivered", "videos entregados"],
    "marcas atendidas": ["brands served", "marcas atendidas"],
    "views somadas": ["total views", "views en total"],
    "Nível 3": ["Level 3", "Nivel 3"],
    "no TikTok Shop": ["on TikTok Shop", "en TikTok Shop"],
    "Mônica Masso sorrindo, com a mão no queixo": ["Mônica Masso smiling, hand on chin", "Mônica Masso sonriendo, con la mano en el mentón"],
    "Creator em Ribeirão Preto": ["Creator based in Brazil", "Creator en Brasil"],
    "Portfólio": ["Portfolio", "Portafolio"],
    "Diferenciais do meu trabalho": ["What sets my work apart", "Lo que distingue mi trabajo"],
    "Gravado em 4K": ["Shot in 4K", "Grabado en 4K"],
    "Áudio profissional": ["Pro audio", "Audio profesional"],
    "Edição dinâmica": ["Dynamic editing", "Edición dinámica"],
    "Conteúdo de": ["Content in", "Contenido de"],
    "alta qualidade": ["high quality", "alta calidad"],
    ", editado com": [", edited with", ", editado con"],
    "dinamismo": ["energy", "dinamismo"],
    "e entregue com": ["and delivered with", "y entregado con"],
    "olhar estético de arquiteta": ["an architect’s eye", "mirada estética de arquitecta"],
    "Falar comigo": ["Get in touch", "Hablar conmigo"],
    "Ver os trabalhos": ["See my work", "Ver los trabajos"],
    "Junte-se a": ["Join", "Súmate a"],
    "+200 marcas": ["200+ brands", "+200 marcas"],
    "que já confiaram no meu trabalho": ["that have trusted my work", "que ya confiaron en mi trabajo"],
    "Marcas com quem já trabalhei": ["Brands I have worked with", "Marcas con las que he trabajado"],

    /* sobre mim */
    "Hello, I’m": ["Hello, I’m", "Hola, soy"],
    "Arquiteta": ["Architect", "Arquitecta"],
    "Sem surpresa": ["No surprises", "Sin sorpresas"],
    "de formação, com olhar estético para composição visual.": ["by training, with an aesthetic eye for visual composition.", "de formación, con mirada estética para la composición visual."],
    "com 29 anos, gravando do interior de SP para marcas nacionais e internacionais.": ["29 years old, shooting in inland São Paulo for Brazilian and international brands.", "con 29 años, grabando desde el interior de São Paulo para marcas nacionales e internacionales."],
    "Mentora e manager": ["Mentor & manager", "Mentora y manager"],
    "por conhecer o olhar da marca, sei como destacar um conteúdo.": ["knowing how brands think, I know how to make content stand out.", "como conozco la mirada de la marca, sé cómo hacer destacar un contenido."],
    "Foco em qualidade": ["Focus on quality", "Foco en la calidad"],
    "gravo em 4K com áudio profissional.": ["I shoot in 4K with professional audio.", "grabo en 4K con audio profesional."],
    "pra ninguém perder o interesse assistindo seu conteúdo.": ["so no one loses interest while watching your content.", "para que nadie pierda el interés al ver tu contenido."],
    "roteiro aprovado antes de gravar.": ["script approved before shooting.", "guion aprobado antes de grabar."],
    "Mônica Masso sentada com o notebook, gravando com o celular": ["Mônica Masso sitting with a laptop, filming with her phone", "Mônica Masso sentada con la laptop, grabando con el celular"],

    /* destaques */
    "Conteúdos de destaque": ["Featured content", "Contenidos destacados"],
    "Vídeos que": ["Videos that", "Videos que"],
    "pararam o feed": ["stopped the scroll", "frenaron el feed"],
    "Clique no vídeo pra assistir": ["Click a video to watch", "Haz clic en el video para verlo"],
    "+114 Mil": ["114K+", "+114 mil"],
    "+11 Mil": ["11K+", "+11 mil"],
    "views no reels": ["Reels views", "views en Reels"],
    "compartilhamentos": ["shares", "compartidos"],
    "Mercado Livre no BBB": ["Mercado Livre on Big Brother Brasil", "Mercado Livre en Gran Hermano Brasil"],
    "HYLØW Club, treino HILIT": ["HYLØW Club, HILIT workout", "HYLØW Club, entrenamiento HILIT"],
    "Escova Nutrah Be Emotion": ["Nutrah Be Emotion hair brush", "Cepillo Nutrah Be Emotion"],
    "Tráfego pago: review espontâneo e divertido sobre o reality, aproveitando o assunto do momento. O vídeo gerou conversa de verdade nos comentários.": ["Paid ads: a spontaneous, fun review about the reality show, riding the topic of the moment. The video sparked real conversation in the comments.", "Publicidad pagada: reseña espontánea y divertida sobre el reality, aprovechando el tema del momento. El video generó conversación de verdad en los comentarios."],
    "Vídeo educativo sobre uma nova modalidade de treino, feito para informar. A intenção era o compartilhamento nichado entre potenciais clientes.": ["Educational video about a new type of workout, made to inform. The goal was niche sharing among potential customers.", "Video educativo sobre una nueva modalidad de entrenamiento, hecho para informar. La intención era que se compartiera en el nicho entre potenciales clientes."],
    "Review de produto na rotina real, para a Polishop. Mostro a escova no meu dia a dia, sem cara de propaganda, para quem assiste se imaginar usando.": ["Product review within a real routine, for Polishop. I show the brush in my daily life, without an ad feel, so viewers can picture themselves using it.", "Reseña de producto en la rutina real, para Polishop. Muestro el cepillo en mi día a día, sin cara de publicidad, para que quien mira se imagine usándolo."],
    "48 comentários": ["48 comments", "48 comentarios"],
    "7 compartilhamentos": ["7 shares", "7 compartidos"],
    "3,2 mil visualizações": ["3.2K views", "3,2 mil visualizaciones"],
    "8 salvamentos": ["8 saves", "8 guardados"],
    "13 salvamentos": ["13 saves", "13 guardados"],
    "25 comentários": ["25 comments", "25 comentarios"],

    /* trabalhos e nichos */
    "Trabalhos por nicho": ["Work by niche", "Trabajos por nicho"],
    "Um portfólio pra": ["A portfolio for", "Un portafolio para"],
    "cada tipo": ["every kind", "cada tipo"],
    "de marca": ["of brand", "de marca"],
    "Filtrar trabalhos por nicho": ["Filter work by niche", "Filtrar trabajos por nicho"],
    "Vídeos do portfólio separados por nicho": ["Portfolio videos by niche", "Videos del portafolio por nicho"],
    "arrasta pro lado pra ver todos →": ["swipe sideways to see all →", "desliza hacia el lado para ver todos →"],
    "· arrasta pro lado pra ver todos →": ["· swipe sideways to see all →", "· desliza hacia el lado para ver todos →"],
    "· arrasta cada fileira pro lado · clique no nome do nicho pra fechar": ["· swipe each row sideways · click a niche name to close it", "· desliza cada fila hacia el lado · haz clic en el nombre del nicho para cerrarlo"],
    "· toque em um nicho pra ver": ["· tap a niche to view", "· toca un nicho para ver"],
    "Clique para fechar ou abrir": ["Click to open or close", "Haz clic para abrir o cerrar"],
    "Todos": ["All", "Todos"],
    "Outros": ["Other", "Otros"],
    "Moda": ["Fashion", "Moda"],
    "Moda praia": ["Swimwear", "Moda playa"],
    "Moda Praia": ["Swimwear", "Moda playa"],
    "Moda Fitness": ["Activewear", "Moda fitness"],
    "Beleza": ["Beauty", "Belleza"],
    "Acessórios": ["Accessories", "Accesorios"],
    "Alimentos e bebidas": ["Food & drinks", "Alimentos y bebidas"],
    "Gastronomia": ["Food", "Gastronomía"],
    "Bebidas": ["Drinks", "Bebidas"],
    "Casa e decoração": ["Home & decor", "Hogar y decoración"],
    "Home": ["Home", "Hogar"],
    "Tecnologia e apps": ["Tech & apps", "Tecnología y apps"],
    "Tecnologia": ["Tech", "Tecnología"],
    "Finanças": ["Finance", "Finanzas"],
    "Imóveis": ["Real estate", "Inmuebles"],
    "Educação": ["Education", "Educación"],
    "Negócios": ["Business", "Negocios"],
    "Saúde e bem-estar": ["Health & wellness", "Salud y bienestar"],
    "Saúde": ["Health", "Salud"],
    "Bem-estar": ["Wellness", "Bienestar"],
    "Achados e presentes": ["Finds & gifts", "Ofertas y regalos"],
    "Promoções": ["Deals", "Ofertas"],
    "Varejo": ["Retail", "Comercio"],
    "Presentes": ["Gifts", "Regalos"],
    "Entretenimento": ["Entertainment", "Entretenimiento"],
    "Casal": ["Couple", "Pareja"],
    "Viagem": ["Travel", "Viajes"],
    "Hospedagem": ["Hospitality", "Hospedaje"],
    "Kids e família": ["Kids & family", "Niños y familia"],
    "Kids": ["Kids", "Niños"],
    "Pets": ["Pets", "Mascotas"],
    "Tutorial": ["Tutorial", "Tutorial"],
    "Demonstrativo": ["Demo", "Demostrativo"],
    "Antes x Depois": ["Before & after", "Antes y después"],
    "Problema x Solução": ["Problem & solution", "Problema y solución"],
    "Humor": ["Comedy", "Humor"],
    "Experiência": ["Experience", "Experiencia"],
    "Depoimento": ["Testimonial", "Testimonio"],
    "Sensorial": ["Sensory", "Sensorial"],
    "Comercial": ["Commercial", "Comercial"],
    "Educativo": ["Educational", "Educativo"],
    "Rotina": ["Routine", "Rutina"],
    "Review": ["Review", "Reseña"],
    "Promocional": ["Promo", "Promocional"],
    "Provador com narração": ["Try-on with voiceover", "Probador con narración"],
    "Provador": ["Try-on", "Probador"],

    /* carrosséis, fotos, bastidores */
    "Carrosséis": ["Carousels", "Carruseles"],
    "Carrossel": ["Carousel", "Carrusel"],
    "criativo": ["posts", "creativo"],
    "2 de outubro": ["October 2", "2 de octubre"],
    "18 de novembro": ["November 18", "18 de noviembre"],
    "Goya Box de outubro": ["Goya Box, October", "Goya Box de octubre"],
    "visualizações": ["views", "visualizaciones"],
    "interações": ["interactions", "interacciones"],
    "curtidas": ["likes", "me gusta"],
    "comentários": ["comments", "comentarios"],
    "salvamentos": ["saves", "guardados"],
    "visitas ao perfil": ["profile visits", "visitas al perfil"],
    "Fotos UGC": ["UGC photos", "Fotos UGC"],
    "Fotos": ["Photos", "Fotos"],
    "com usuário em foco": ["with people in focus", "con el usuario en foco"],
    "Bastidores": ["Behind the scenes", "Detrás de cámaras"],
    "O que eu uso": ["What I use", "Lo que uso"],
    "pra gravar": ["to shoot", "para grabar"],
    "Tripé Ulanzi": ["Ulanzi tripod", "Trípode Ulanzi"],
    "Firme e ajustável, mantém o enquadramento em qualquer cenário.": ["Sturdy and adjustable, keeps the framing in any setting.", "Firme y ajustable, mantiene el encuadre en cualquier escenario."],
    "Áudio profissional e limpo, mesmo com barulho ao redor.": ["Clean, professional audio, even with noise around.", "Audio profesional y limpio, incluso con ruido alrededor."],
    "Iluminação Ulanzi": ["Ulanzi lighting", "Iluminación Ulanzi"],
    "Luz que valoriza o produto e deixa a imagem com cara de estúdio.": ["Light that flatters the product and gives a studio look.", "Luz que realza el producto y da un aire de estudio."],
    "Gravação em 4K, com a nitidez que o seu vídeo pede.": ["4K recording, with the sharpness your video needs.", "Grabación en 4K, con la nitidez que tu video pide."],
    "Canva e CapCut": ["Canva and CapCut", "Canva y CapCut"],
    "Edição dinâmica, legendas criativas e ajustes finais.": ["Dynamic editing, creative captions and final touches.", "Edición dinámica, subtítulos creativos y ajustes finales."],
    "Onde eu gravo": ["Where I shoot", "Dónde grabo"],
    "Ambientes reais onde eu gravo, para o seu produto aparecer na rotina de verdade.": ["Real spaces where I shoot, so your product shows up in real everyday life.", "Ambientes reales donde grabo, para que tu producto aparezca en la rutina de verdad."],
    "Sala de estar": ["Living room", "Sala de estar"],
    "Sala de jantar": ["Dining room", "Comedor"],
    "Cozinha": ["Kitchen", "Cocina"],
    "Varanda gourmet": ["Gourmet balcony", "Balcón gourmet"],
    "Sala de TV": ["TV room", "Sala de TV"],
    "Quarto": ["Bedroom", "Habitación"],
    "Banheiro": ["Bathroom", "Baño"],
    "Escritório": ["Home office", "Oficina"],
    "Canteiro em frente ao apê": ["Garden by my building", "Jardín frente al edificio"],
    "Piscina": ["Pool", "Piscina"],
    "Academia Bluefit": ["Bluefit gym", "Gimnasio Bluefit"],
    "Vídeo do portfólio": ["Portfolio video", "Video del portafolio"],
    "Fechar vídeo": ["Close video", "Cerrar video"],
    "Vídeo anterior": ["Previous video", "Video anterior"],
    "Próximo vídeo": ["Next video", "Siguiente video"],

    /* formatos */
    "UGC x Influência x TikTok Shop": ["UGC vs. Influencer vs. TikTok Shop", "UGC vs. Influencia vs. TikTok Shop"],
    "O que cada formato": ["What each format", "Lo que cada formato"],
    "entrega": ["delivers", "ofrece"],
    "Influência": ["Influencer", "Influencia"],
    "Conteúdo que eu crio para a": ["Content I create for", "Contenido que creo para que"],
    "sua marca": ["your brand", "tu marca"],
    "publicar.": ["to publish.", "publique."],
    "Conteúdo publicado no": ["Content published on", "Contenido publicado en"],
    "meu perfil": ["my profile", "mi perfil"],
    ", em colaboração com a marca.": [", in collaboration with the brand.", ", en colaboración con la marca."],
    "Vídeos que": ["Videos that", "Videos que"],
    "vendem direto": ["sell directly", "venden directo"],
    "pelo meu TikTok Shop.": ["through my TikTok Shop.", "por mi TikTok Shop."],
    "Onde aparece": ["Where it appears", "Dónde aparece"],
    "O que você recebe": ["What you get", "Lo que recibes"],
    "Como é cobrado": ["How it is priced", "Cómo se cobra"],
    "Ideal para": ["Best for", "Ideal para"],
    "Nas redes, no site e nos anúncios da marca.": ["On the brand’s social media, website and ads.", "En las redes, el sitio web y los anuncios de la marca."],
    "Roteiro, gravação em 4K, edição e finalização, com os arquivos prontos para usar.": ["Script, 4K filming, editing and finishing, with ready-to-use files.", "Guion, grabación en 4K, edición y acabado, con los archivos listos para usar."],
    "Por pacote ou vídeo unitário.": ["Per package or single video.", "Por paquete o video individual."],
    "Anúncios e conteúdo dos canais da marca.": ["Ads and content for the brand’s channels.", "Anuncios y contenido para los canales de la marca."],
    "No meu Instagram, para a minha audiência.": ["On my Instagram, to my audience.", "En mi Instagram, para mi audiencia."],
    "Reels, stories ou carrossel, somando o meu alcance e engajamento ao da marca.": ["Reels, stories or carousel, adding my reach and engagement to the brand’s.", "Reels, historias o carrusel, sumando mi alcance e interacción a los de la marca."],
    "Por formato ou pacote mensal.": ["Per format or monthly package.", "Por formato o paquete mensual."],
    "Reconhecimento e prova social.": ["Awareness and social proof.", "Reconocimiento y prueba social."],
    "No meu TikTok, com o produto para compra no próprio vídeo.": ["On my TikTok, with the product shoppable right in the video.", "En mi TikTok, con el producto a la venta en el propio video."],
    "Vídeos nativos da plataforma. Uso fora dela é cobrado como UGC.": ["Platform-native videos. Use outside TikTok is priced as UGC.", "Videos nativos de la plataforma. El uso fuera de ella se cobra como UGC."],
    "Valor por vídeo mais comissão sobre as vendas.": ["Fee per video plus sales commission.", "Valor por video más comisión sobre las ventas."],
    "Venda e conversão.": ["Sales and conversion.", "Venta y conversión."],

    /* valores */
    "Redes sociais": ["Social media", "Redes sociales"],
    "Meu alcance": ["My reach", "Mi alcance"],
    "nas redes": ["on social", "en redes"],
    "Valores": ["Pricing", "Precios"],
    "por formato": ["by format", "por formato"],
    "Vídeos para a sua marca": ["Videos for your brand", "Videos para tu marca"],
    "Roteiro, gravação, edição e finalização feitos por mim, para a sua marca usar nas redes sociais, no site ou em tráfego pago.": ["Script, filming, editing and finishing done by me, for your brand to use on social media, your website or paid ads.", "Guion, grabación, edición y acabado hechos por mí, para que tu marca los use en redes sociales, sitio web o publicidad pagada."],
    "Pacotes de vídeo": ["Video packages", "Paquetes de video"],
    "Essencial": ["Essential", "Esencial"],
    "Performance": ["Performance", "Performance"],
    "Todos os pacotes incluem": ["Every package includes", "Todos los paquetes incluyen"],
    "Roteiro personalizado e otimizado para conversão": ["Custom script optimized for conversion", "Guion personalizado y optimizado para conversión"],
    "Gravação em alta qualidade (4K) e edição dinâmica, para gerar engajamento nas redes sociais": ["High-quality (4K) filming and dynamic editing, to drive engagement on social media", "Grabación en alta calidad (4K) y edición dinámica, para generar interacción en redes sociales"],
    "Uso da minha imagem em tráfego pago por 3 meses e vitalício em redes sociais": ["Use of my likeness in paid ads for 3 months, and lifetime use on organic social media", "Uso de mi imagen en publicidad pagada por 3 meses y de por vida en redes sociales"],
    "Observações": ["Terms", "Observaciones"],
    "Prazo de entrega de 10 dias úteis": ["Delivery within 10 business days", "Plazo de entrega de 10 días hábiles"],
    "Pagamento de 50% no contrato e 50% na entrega dos conteúdos": ["50% payment on contract and 50% on content delivery", "Pago del 50% al contratar y 50% al entregar los contenidos"],
    "Para vídeos sazonais (com namorado, mãe ou kids), consultar valores": ["For seasonal videos (with partner, mom or kids), ask for a quote", "Para videos de temporada (con pareja, mamá o niños), consultar precios"],
    "Unitário": ["Single videos", "Individual"],
    "Vídeo ADS": ["Ad video", "Video para anuncios"],
    "Vídeo Criativo": ["Creative video", "Video creativo"],
    "Carrossel Criativo": ["Creative carousel", "Carrusel creativo"],
    "Até 20 segundos": ["Up to 20 seconds", "Hasta 20 segundos"],
    "Sem legenda": ["No captions", "Sin subtítulos"],
    "Edição básica": ["Basic editing", "Edición básica"],
    "Até 90 segundos": ["Up to 90 seconds", "Hasta 90 segundos"],
    "Legenda criativa": ["Creative captions", "Subtítulos creativos"],
    "Efeitos sonoros": ["Sound effects", "Efectos de sonido"],
    "Edição pro": ["Pro editing", "Edición pro"],
    "5 telas": ["5 slides", "5 láminas"],
    "Extras": ["Add-ons", "Extras"],
    "Para turbinar qualquer um dos pacotes ou vídeos acima.": ["To boost any of the packages or videos above.", "Para potenciar cualquiera de los paquetes o videos anteriores."],
    "Urgência": ["Rush delivery", "Urgencia"],
    "Entrega em até 3 dias úteis, em vez do prazo padrão de 10 dias úteis.": ["Delivery within 3 business days instead of the standard 10.", "Entrega en hasta 3 días hábiles, en lugar del plazo estándar de 10."],
    "Hook (gancho)": ["Extra hook", "Hook (gancho)"],
    "cada": ["each", "cada uno"],
    "Abertura extra para os primeiros segundos do vídeo, para você testar ganchos diferentes. Segue a mesma cena e a mesma edição do vídeo base; edições diferenciadas (como reação) têm valor adicional.": ["An extra opening for the first seconds of the video, so you can test different hooks. Same scene and editing as the base video; special edits (such as reactions) cost extra.", "Apertura extra para los primeros segundos del video, para que pruebes distintos ganchos. Misma escena y edición del video base; ediciones especiales (como reacción) tienen costo adicional."],
    "CTA (final)": ["Extra CTA (ending)", "CTA (final)"],
    "Chamada final para ação, no fim do vídeo. Segue a mesma cena e a mesma edição do vídeo base; edições diferenciadas têm valor adicional.": ["A closing call to action at the end of the video. Same scene and editing as the base video; special edits cost extra.", "Llamada a la acción al final del video. Misma escena y edición del video base; ediciones especiales tienen costo adicional."],
    "Versão horizontal": ["Horizontal version", "Versión horizontal"],
    "O mesmo vídeo no formato horizontal, seguindo o roteiro do original. Se for outro roteiro, é cobrado como um novo vídeo.": ["The same video in horizontal format, following the original script. A different script is billed as a new video.", "El mismo video en formato horizontal, siguiendo el guion original. Si es otro guion, se cobra como un video nuevo."],
    "Vídeos crus": ["Raw footage", "Videos sin editar"],
    "O material bruto, sem edição final. Precisa de edição básica para ser compartilhado, com ajuste de áudio e cortes de início e fim.": ["The raw material, without final editing. It needs basic editing before sharing, with audio adjustment and start and end cuts.", "El material en bruto, sin edición final. Necesita una edición básica para compartirse, con ajuste de audio y cortes de inicio y fin."],
    "Adicional de 3 meses de ADS": ["3 extra months of ad usage", "3 meses adicionales de anuncios"],
    "Mais 3 meses de uso da minha imagem em tráfego pago, além do período incluso no pacote.": ["3 more months of use of my likeness in paid ads, beyond the period included in the package.", "3 meses más de uso de mi imagen en publicidad pagada, además del período incluido en el paquete."],
    "Vídeo para YouTube": ["YouTube video", "Video para YouTube"],
    "Vídeo de até 5 minutos para o canal da marca, com roteiro, gravação e edição.": ["A video of up to 5 minutes for the brand’s channel, with script, filming and editing.", "Video de hasta 5 minutos para el canal de la marca, con guion, grabación y edición."],
    "Montagem de cenário": ["Set styling", "Montaje de escenario"],
    "Quando o vídeo pede um cenário montado. Itens que precisem ser comprados são cobrados à parte.": ["When the video needs a styled set. Items that must be purchased are billed separately.", "Cuando el video pide un escenario montado. Los artículos que haya que comprar se cobran aparte."],
    "Diária de gravação": ["Full shooting day", "Jornada de grabación"],
    "Um dia inteiro de gravação, com até 10 vídeos produzidos.": ["A full day of shooting, with up to 10 videos produced.", "Un día entero de grabación, con hasta 10 videos producidos."],
    "Taxa de assistente": ["Assistant fee", "Tarifa de asistente"],
    "Assistente na produção, para gravar mais vídeos em gravações externas ou diárias.": ["A production assistant, to shoot more videos on location or on full days.", "Asistente en la producción, para grabar más videos en exteriores o jornadas."],
    "Deslocamento / diária": ["Travel / per day", "Traslado / por día"],
    "Cobrado nas gravações externas, dentro de Ribeirão Preto-SP.": ["Charged for on-location shoots within Ribeirão Preto, SP.", "Se cobra en grabaciones externas, dentro de Ribeirão Preto-SP."],

    /* pacote estratégico */
    "Especial de Natal": ["Christmas special", "Especial de Navidad"],
    "Especial Black Friday": ["Black Friday special", "Especial Black Friday"],
    "Pacote estratégico": ["Strategic package", "Paquete estratégico"],
    "Campanha de": ["Campaign:", "Campaña de"],
    "Natal": ["Christmas", "Navidad"],
    "As três etapas do funil em uma só gravação, com condição especial de temporada. Menos produção, mais conteúdo para a sua campanha de fim de ano.": ["All three funnel stages in a single shoot, with a seasonal offer. Less production, more content for your holiday campaign.", "Las tres etapas del embudo en una sola grabación, con condición especial de temporada. Menos producción, más contenido para tu campaña de fin de año."],
    "As três etapas do funil em uma só gravação, com condição especial de temporada. Menos produção, mais conteúdo para vender na Black Friday.": ["All three funnel stages in a single shoot, with a seasonal offer. Less production, more content to sell on Black Friday.", "Las tres etapas del embudo en una sola grabación, con condición especial de temporada. Menos producción, más contenido para vender en Black Friday."],
    "Topo de funil": ["Top of funnel", "Parte alta del embudo"],
    "Meio de funil": ["Middle of funnel", "Mitad del embudo"],
    "Fundo de funil": ["Bottom of funnel", "Final del embudo"],
    "20 a 30 segundos": ["20 to 30 seconds", "20 a 30 segundos"],
    "30 a 40 segundos": ["30 to 40 seconds", "30 a 40 segundos"],
    "40 a 60 segundos": ["40 to 60 seconds", "40 a 60 segundos"],
    "Apresenta a marca de forma despretensiosa. Conteúdo de identificação e humor que geram reconhecimento imediato e ampliam o alcance de forma rápida.": ["Introduces the brand in a laid-back way. Relatable, humorous content that creates instant recognition and expands reach quickly.", "Presenta la marca sin pretensiones. Contenido de identificación y humor que genera reconocimiento inmediato y amplía el alcance rápidamente."],
    "Soluciona questões da audiência de forma genérica. Conteúdo que apresenta a dor com leveza e constrói confiança na marca.": ["Addresses the audience’s questions broadly. Content that presents the pain point lightly and builds trust in the brand.", "Resuelve dudas de la audiencia de forma general. Contenido que presenta el problema con ligereza y construye confianza en la marca."],
    "Produto específico como solução direta para uma dor pontual. Conteúdo que conecta especificações à experiência de uso, impulsionando a decisão de compra.": ["A specific product as a direct solution to a specific pain point. Content that connects features to the user experience, driving the purchase decision.", "Un producto específico como solución directa a un problema puntual. Contenido que conecta las especificaciones con la experiencia de uso, impulsando la decisión de compra."],
    "Nesta campanha, as três etapas do funil são gravadas no mesmo momento, com o mesmo cenário e figurino, garantindo consistência visual e otimização de produção. Os conteúdos são pensados estrategicamente para cada fase do funil, respeitando o tempo ideal de cada formato e podendo incluir a participação de casal ou família, de acordo com a ocasião sazonal da campanha.": ["In this campaign, all three funnel stages are shot at the same time, with the same set and outfit, ensuring visual consistency and efficient production. Content is planned strategically for each funnel stage, respecting the ideal length of each format, and may include my partner or family, depending on the seasonal occasion.", "En esta campaña, las tres etapas del embudo se graban en el mismo momento, con el mismo escenario y vestuario, garantizando consistencia visual y optimización de la producción. Los contenidos se piensan estratégicamente para cada fase del embudo, respetando la duración ideal de cada formato, y pueden incluir a mi pareja o familia, según la ocasión de temporada."],
    "Quero esse pacote": ["I want this package", "Quiero este paquete"],

    /* instagram */
    "Influencer digital": ["Digital influencer", "Influencer digital"],
    "Conteúdo publicado no meu Instagram, em colaboração com a marca, para compartilharmos o engajamento e a audiência.": ["Content published on my Instagram, in collaboration with the brand, so we share engagement and audience.", "Contenido publicado en mi Instagram, en colaboración con la marca, para compartir la interacción y la audiencia."],
    "Meu Instagram": ["My Instagram", "Mi Instagram"],
    "seguidores": ["followers", "seguidores"],
    "contas alcançadas": ["accounts reached", "cuentas alcanzadas"],
    "engajamento": ["engagement", "interacción"],
    "Gênero": ["Gender", "Género"],
    "Idade": ["Age", "Edad"],
    "Cidades": ["Cities", "Ciudades"],
    "Mulheres": ["Women", "Mujeres"],
    "Homens": ["Men", "Hombres"],
    "Não informado": ["Not specified", "No informado"],
    "18 a 24": ["18–24", "18 a 24"],
    "25 a 34": ["25–34", "25 a 34"],
    "35 a 44": ["35–44", "35 a 44"],
    "45 a 54": ["45–54", "45 a 54"],
    "Resultados de campanha": ["Campaign results", "Resultados de campaña"],
    "em receita gerada pelo meu link de afiliada, em 74 pedidos. Dados do painel de afiliados da marca.": ["in revenue from my affiliate link, across 74 orders. Data from the brand’s affiliate dashboard.", "en ingresos generados por mi enlace de afiliada, en 74 pedidos. Datos del panel de afiliados de la marca."],
    "Carrossel no meu perfil": ["Carousel on my profile", "Carrusel en mi perfil"],
    "views em um único carrossel, com mais de 1 mil interações, em parceria com a marca. Publicado em 30 de agosto de 2026.": ["views on a single carousel, with over 1K interactions, in partnership with the brand. Published on August 30, 2026.", "views en un solo carrusel, con más de mil interacciones, en colaboración con la marca. Publicado el 30 de agosto de 2026."],
    "Stories": ["Stories", "Historias"],
    "sequência mínima de 2 telas": ["minimum sequence of 2 frames", "secuencia mínima de 2 pantallas"],
    "Vídeo Reels": ["Reels video", "Video Reels"],
    "+ 1 sequência de stories de bônus": ["+ 1 bonus story sequence", "+ 1 secuencia de historias de regalo"],
    "Pacote mensal": ["Monthly package", "Paquete mensual"],
    "1 Reels + repost no TikTok + 2 sequências de stories": ["1 Reel + TikTok repost + 2 story sequences", "1 Reel + repost en TikTok + 2 secuencias de historias"],
    "Mais completo": ["Most complete", "Más completo"],
    "Como funciona": ["How it works", "Cómo funciona"],
    "O produto ou serviço deve ser enviado ou realizado previamente e, mediante minha aprovação, será divulgado e indicado. Caso não haja sinergia com o produto, a colaboração será cancelada": ["The product or service must be sent or provided in advance and, upon my approval, will be featured and recommended. If it is not a good fit, the collaboration is cancelled", "El producto o servicio debe enviarse o realizarse previamente y, con mi aprobación, se divulgará y recomendará. Si no hay afinidad con el producto, la colaboración se cancela"],
    "Os conteúdos serão postados em Collab entre o meu perfil e o da marca": ["Content is posted as a Collab between my profile and the brand’s", "Los contenidos se publican en Collab entre mi perfil y el de la marca"],
    "O valor é referente ao cachê, além do produto ou serviço. Frete, entrega e taxa de deslocamento (se houver) ficam por conta da marca": ["The price covers my fee, in addition to the product or service. Shipping, delivery and travel costs (if any) are covered by the brand", "El valor corresponde a mi tarifa, además del producto o servicio. Envío, entrega y traslado (si hubiera) corren por cuenta de la marca"],
    "Em casos sem serviços ou produtos, poderá ser adicionada uma taxa extra ao valor do cachê": ["When there is no product or service, an extra amount may be added to the fee", "En casos sin servicios o productos, podrá añadirse un cargo extra a la tarifa"],
    "Pagamento de 50% no contrato e 50% antes da postagem dos conteúdos": ["50% payment on contract and 50% before posting", "Pago del 50% al contratar y 50% antes de publicar"],

    /* tiktok */
    "Vídeos nativos no meu TikTok Shop, com comissão sobre as vendas.": ["Native videos on my TikTok Shop, with sales commission.", "Videos nativos en mi TikTok Shop, con comisión sobre las ventas."],
    "Meu TikTok Shop": ["My TikTok Shop", "Mi TikTok Shop"],
    "Produtos que mais vendem": ["Best-selling products", "Productos más vendidos"],
    "Categorias (% do GMV)": ["Categories (% of GMV)", "Categorías (% del GMV)"],
    "Funil de vendas": ["Sales funnel", "Embudo de ventas"],
    "Vídeos que mais venderam": ["Top-selling videos", "Videos que más vendieron"],
    "Vídeos nativos reais do meu TikTok Shop. Toque no vídeo para assistir.": ["Real native videos from my TikTok Shop. Tap a video to watch.", "Videos nativos reales de mi TikTok Shop. Toca el video para verlo."],
    "Ver no TikTok ↗": ["View on TikTok ↗", "Ver en TikTok ↗"],
    "Capinha de iPhone": ["iPhone case", "Funda de iPhone"],
    "Capa de iPhone": ["iPhone case", "Funda de iPhone"],
    "Rímel Colossal": ["Colossal mascara", "Máscara Colossal"],
    "Caderno": ["Notebook", "Cuaderno"],
    "Travesseiro": ["Pillow", "Almohada"],
    "Travesseiro Fresh": ["Fresh pillow", "Almohada Fresh"],
    "Máscara Maybelline": ["Maybelline mascara", "Máscara Maybelline"],
    "Edredom Hoomy": ["Hoomy comforter", "Edredón Hoomy"],
    "Toalhas Hoomy": ["Hoomy towels", "Toallas Hoomy"],
    "Celular e acessórios": ["Phones & accessories", "Celular y accesorios"],
    "Casa e cama": ["Home & bedding", "Hogar y cama"],
    "Papelaria": ["Stationery", "Papelería"],
    "Cliques por impressão": ["Clicks per impression", "Clics por impresión"],
    "Compras por clique": ["Purchases per click", "Compras por clic"],
    "Ticket médio": ["Average order value", "Ticket promedio"],
    "itens vendidos (+461%)": ["items sold (+461%)", "artículos vendidos (+461%)"],
    "GMV atribuído (+364%)": ["attributed GMV (+364%)", "GMV atribuido (+364%)"],
    "impressões de produto": ["product impressions", "impresiones de producto"],
    "cliques no produto": ["product clicks", "clics en el producto"],
    "Vídeo nativo": ["Native video", "Video nativo"],
    "Gravado por mim na plataforma, valor unitário": ["Filmed by me on the platform, price per video", "Grabado por mí en la plataforma, precio por video"],
    "unitário": ["each", "por video"],
    "Pacote 10 vídeos": ["10-video package", "Paquete de 10 videos"],
    "Vídeos nativos para o mesmo produto recebido": ["Native videos for the same product received", "Videos nativos para el mismo producto recibido"],
    "Comissão": ["Commission", "Comisión"],
    "Definida pela marca na plataforma": ["Set by the brand on the platform", "Definida por la marca en la plataforma"],
    "mínimo": ["minimum", "mínimo"],
    "Na contratação do vídeo nativo, a marca pode escolher entre vídeos unitários ou fechar o pacote.": ["For native videos, the brand can choose single videos or the package.", "Al contratar video nativo, la marca puede elegir videos individuales o el paquete."],
    "A comissão é definida via plataforma, porém trabalho com o mínimo de 10%.": ["Commission is set on the platform, and I work with a 10% minimum.", "La comisión se define en la plataforma, pero trabajo con un mínimo del 10%."],
    "Os vídeos são realizados em modo nativo (veja exemplos no meu TikTok Shop). Para produções e edições especializadas, o vídeo se torna UGC, com valores na tabela UGC.": ["Videos are made natively (see examples on my TikTok Shop). For specialized production and editing, the video becomes UGC, priced per the UGC table.", "Los videos se hacen en modo nativo (mira ejemplos en mi TikTok Shop). Para producciones y ediciones especializadas, el video pasa a ser UGC, con los precios de la tabla UGC."],
    "O uso do vídeo do TikTok Shop (mesmo nativo) fora da plataforma será cobrado como conteúdo UGC.": ["Using a TikTok Shop video (even native) outside the platform is billed as UGC content.", "El uso del video de TikTok Shop (aun nativo) fuera de la plataforma se cobra como contenido UGC."],

    /* números, depoimentos, contato */
    "Números e depoimentos": ["Numbers & testimonials", "Números y testimonios"],
    "Resultados que": ["Results that", "Resultados que"],
    "falam por mim": ["speak for me", "hablan por mí"],
    "nichos atendidos": ["niches covered", "nichos atendidos"],
    "O que as marcas dizem": ["What brands say", "Lo que dicen las marcas"],
    "Avaliações nas plataformas": ["Platform reviews", "Reseñas en las plataformas"],
    "Avaliações anteriores": ["Previous reviews", "Reseñas anteriores"],
    "Próximas avaliações": ["Next reviews", "Siguientes reseñas"],
    "Avaliações de marcas nas plataformas, role para o lado": ["Brand reviews on platforms, scroll sideways", "Reseñas de marcas en plataformas, desliza hacia el lado"],
    "Marca parceira": ["Partner brand", "Marca aliada"],
    "Vídeo aprovado": ["Approved video", "Video aprobado"],
    "Mônica Masso fazendo uma selfie com o celular": ["Mônica Masso taking a selfie with her phone", "Mônica Masso haciéndose una selfie con el celular"],
    "Bora criar": ["Let’s create", "¿Creamos"],
    "juntos?": ["together?", "juntos?"],
    "bora criar juntos?": ["let’s create together?", "¿creamos juntos?"],
    "Quer saber o investimento?": ["Want to know the investment?", "¿Quieres saber la inversión?"],
    "Os valores variam conforme o nicho, o formato e a quantidade de vídeos. Me chame no WhatsApp contando sobre a sua marca e eu envio a tabela e um orçamento sob medida.": ["Rates vary by niche, format and number of videos. Message me on WhatsApp about your brand and I’ll send the price table and a tailored quote.", "Los valores varían según el nicho, el formato y la cantidad de videos. Escríbeme por WhatsApp contando sobre tu marca y te envío la tabla y un presupuesto a medida."],
    "Pedir valores no WhatsApp": ["Ask for rates on WhatsApp", "Pedir valores por WhatsApp"],
    "Me conta sobre a sua marca e o que você precisa. Eu respondo rapidinho com uma proposta feita pra você.": ["Tell me about your brand and what you need. I’ll quickly get back to you with a tailored proposal.", "Cuéntame sobre tu marca y lo que necesitas. Respondo rápido con una propuesta hecha para ti."],
    "Seu nome": ["Your name", "Tu nombre"],
    "Como posso te chamar?": ["What should I call you?", "¿Cómo puedo llamarte?"],
    "Seu e-mail": ["Your e-mail", "Tu e-mail"],
    "voce@suamarca.com.br": ["you@yourbrand.com", "tu@tumarca.com"],
    "Mensagem": ["Message", "Mensaje"],
    "Conta sobre a marca, o produto e o que você precisa": ["Tell me about the brand, the product and what you need", "Cuéntame sobre la marca, el producto y lo que necesitas"],
    "Enviar mensagem": ["Send message", "Enviar mensaje"],
    "Não consegui enviar agora. Me chama no WhatsApp ou escreve para ugcmonicamasso@gmail.com.": ["I couldn’t send it right now. Message me on WhatsApp or write to ugcmonicamasso@gmail.com.", "No pude enviarlo ahora. Escríbeme por WhatsApp o a ugcmonicamasso@gmail.com."],
    "Mensagem recebida!": ["Message received!", "¡Mensaje recibido!"],
    "Obrigada pelo contato. Eu respondo em até 1 dia útil. Se for urgente, me chama no WhatsApp.": ["Thanks for reaching out. I reply within 1 business day. If it’s urgent, message me on WhatsApp.", "Gracias por escribirme. Respondo en hasta 1 día hábil. Si es urgente, escríbeme por WhatsApp."],
    "Falar com a Mônica no WhatsApp": ["Message Mônica on WhatsApp", "Hablar con Mônica por WhatsApp"],
    "© Mônica Masso. Creator em Ribeirão Preto.": ["© Mônica Masso. Creator based in Ribeirão Preto, Brazil.", "© Mônica Masso. Creator en Ribeirão Preto, Brasil."],
    "Mônica Masso. Creator em Ribeirão Preto.": ["Mônica Masso. Creator based in Ribeirão Preto, Brazil.", "Mônica Masso. Creator en Ribeirão Preto, Brasil."]
  };

  const norm = (t) => String(t).replace(/\s+/g, " ").trim();
  /* Datas das métricas (mudam todo mês) */
  const MESES = { janeiro: ["January", "enero"], fevereiro: ["February", "febrero"], "março": ["March", "marzo"], abril: ["April", "abril"], maio: ["May", "mayo"], junho: ["June", "junio"], julho: ["July", "julio"], agosto: ["August", "agosto"], setembro: ["September", "septiembre"], outubro: ["October", "octubre"], novembro: ["November", "noviembre"], dezembro: ["December", "diciembre"] };
  const CURTOS = { jan: ["Jan", "ene"], fev: ["Feb", "feb"], mar: ["Mar", "mar"], abr: ["Apr", "abr"], mai: ["May", "may"], jun: ["Jun", "jun"], jul: ["Jul", "jul"], ago: ["Aug", "ago"], set: ["Sep", "sep"], out: ["Oct", "oct"], nov: ["Nov", "nov"], dez: ["Dec", "dic"] };
  const data = (t) => t
    .replace(/(\d+)º? de (janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro) de (\d{4})/g, (m, d, mes, a) => I ? `${d} de ${MESES[mes][1]} de ${a}` : `${MESES[mes][0]} ${d}, ${a}`)
    .replace(/(\d{1,2}) (jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez) a (\d{1,2}) (jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez) de (\d{4})/g, (m, d1, m1, d2, m2, a) => I ? `${d1} ${CURTOS[m1][1]} a ${d2} ${CURTOS[m2][1]} de ${a}` : `${CURTOS[m1][0]} ${d1} to ${CURTOS[m2][0]} ${d2}, ${a}`);
  const T = (t) => { const n = norm(t); return D[n] ? D[n][I] : n; };
  const P = (en, es) => (I ? es : en);

  /* Textos que têm uma parte que muda (marca, número, data) */
  const PADROES = [
    [/^· (.+)$/, (m) => { const p = m[1].split(" · "); return p.some((x) => D[x] || /vendid/.test(x)) ? "· " + p.map((x) => traduz(x) || x).join(" · ") : null; }],
    [/^Vídeos anteriores de (.+)$/, (m) => P(`Previous ${T(m[1])} videos`, `Videos anteriores de ${T(m[1])}`)],
    [/^Próximos vídeos de (.+)$/, (m) => P(`Next ${T(m[1])} videos`, `Siguientes videos de ${T(m[1])}`)],
    [/^Avaliação 5 estrelas (?:d[aoe]s?) (.+)$/, (m) => P(`5-star review from ${m[1]}`, `Reseña de 5 estrellas de ${m[1]}`)],
    [/^Atualizado em (\S+) de (\d{4})$/, (m) => MESES[m[1]] ? P(`Updated ${MESES[m[1]][0]} ${m[2]}`, `Actualizado en ${MESES[m[1]][1]} de ${m[2]}`) : null],
    [/^\d{1,2} \S{3} a \d{1,2} \S{3} de \d{4}$/, (m) => data(m[0])],
    [/^Números reais do painel profissional do Instagram.*atualizados em (.+?); visualizações.*\(painel de (.+?)\)\./, (m) => P(
      `Real numbers from the Instagram professional dashboard, with no manual changes: followers and audience profile updated on ${data(m[1])}; views, accounts reached and interactions from the last 90 days (dashboard of ${m[2]}). Percentages and engagement rate calculated automatically from this data (engagement = interactions ÷ accounts reached).`,
      `Números reales del panel profesional de Instagram, sin alteración manual: seguidores y perfil del público actualizados el ${data(m[1])}; visualizaciones, cuentas alcanzadas e interacciones de los últimos 90 días (panel del ${m[2]}). Porcentajes y tasa de interacción calculados automáticamente (interacción = interacciones ÷ cuentas alcanzadas).`)],
    [/^Visualizações conforme o TikTok Studio \(atualizadas em (.+?)\)\..*total do TikTok Shop nos últimos 30 dias \((.+?)\)/, (m) => P(
      `Views according to TikTok Studio (updated ${m[1]}). Products sold: TikTok Shop total for the last 30 days (${data(m[2])}), adding up each product’s variations.`,
      `Visualizaciones según TikTok Studio (actualizadas el ${m[1]}). Productos vendidos: total de TikTok Shop en los últimos 30 días (${data(m[2])}), sumando las versiones de cada producto.`)],
    [/^Números reais da Central de Afiliados do TikTok Shop/, () => P(
      "Real numbers from the TikTok Shop Affiliate Center (last 30 days), with no manual changes. Attributed GMV is the sales value generated by my videos. Rates, average order value and categories calculated automatically from this data (clicks per impression = clicks ÷ impressions; purchases per click = items sold ÷ clicks; average order value = GMV ÷ items sold).",
      "Números reales del Centro de Afiliados de TikTok Shop (últimos 30 días), sin alteración manual. El GMV atribuido es el valor vendido a partir de mis videos. Tasas, ticket promedio y categorías calculados automáticamente (clics por impresión = clics ÷ impresiones; compras por clic = artículos vendidos ÷ clics; ticket promedio = GMV ÷ artículos vendidos).")],
    /* calculadora de orçamento */
    [/^(\d+) (Vídeos?|Carrosséis?|Carrossel|Diárias?) (.+)$/, (m) => {
      const n = +m[1], base = { "Vídeo": ["video", "video"], "Vídeos": ["video", "video"], "Carrossel": ["carousel", "carrusel"], "Carrosséis": ["carousel", "carrusel"], "Diária": ["recording day", "jornada de grabación"], "Diárias": ["recording day", "jornada de grabación"] }[m[2]];
      const resto = m[3];
      const nome = { "ADS": "ADS", "Criativo": ["Creative", "Creativo"], "Criativos": ["Creative", "Creativo"], "Carrossel Criativo": null, "de gravação": "" }[resto];
      if (resto === "ADS") return P(`${n} ADS video${n > 1 ? "s" : ""}`, `${n} video${n > 1 ? "s" : ""} ADS`);
      if (m[2].startsWith("Vídeo") && /^Criativos?$/.test(resto)) return P(`${n} creative video${n > 1 ? "s" : ""}`, `${n} video${n > 1 ? "s" : ""} creativo${n > 1 ? "s" : ""}`);
      if (/^Criativos?$/.test(resto) && /^Carross/.test(m[2])) return P(`${n} creative carousel${n > 1 ? "s" : ""}`, `${n} carrusel${n > 1 ? "es" : ""} creativo${n > 1 ? "s" : ""}`);
      if (m[2].startsWith("Vídeo") && /^YouTube/.test(resto)) return P(`${n} YouTube video${n > 1 ? "s" : ""} (long format)`, `${n} video${n > 1 ? "s" : ""} de YouTube (larga duración)`);
      if (m[2].startsWith("Diária") && /^de gravação$/.test(resto)) return P(`${n} recording day${n > 1 ? "s" : ""}`, `${n} jornada${n > 1 ? "s" : ""} de grabación`);
      return null;
    }],
    [/^(R\$ [\d.,]+) por vídeo$/, (m) => P(`${m[1]} per video`, `${m[1]} por video`)],
    [/^economize (R\$ [\d.,]+)$/, (m) => P(`save ${m[1]}`, `ahorra ${m[1]}`)],
    [/^O que está incluso: (.+)$/, (m) => P(`What is included: ${T(m[1])}`, `Qué incluye: ${T(m[1])}`)],
    [/^(.+) × (\d+)$/, (m) => traduz(m[1]) ? `${T(m[1])} × ${m[2]}` : null],
    [/^(.+) \+(\d+)%$/, (m) => traduz(m[1]) ? `${T(m[1])} +${m[2]}%` : null],
    [/^Para mais de (\d+) vídeos criativos, o valor é combinado diretamente\. Entre em contato pelo WhatsApp\.$/, (m) => P(`For more than ${m[1]} creative videos, the price is agreed directly. Contact me on WhatsApp.`, `Para más de ${m[1]} videos creativos, el valor se acuerda directamente. Escríbeme por WhatsApp.`)],
    [/^(.+) · (.+)$/, (m) => {
      const partes = m[0].split(" · "), r = partes.map((p) => {
        const a = /^Pacote (.+)$/.exec(p), b = /^economia de (R\$ [\d.,]+)$/.exec(p), c = /^(R\$ [\d.,]+) por vídeo$/.exec(p), e = /^a partir de (R\$ [\d.,]+)$/.exec(p);
        if (a) return P(`${T(a[1])} package`, `Paquete ${T(a[1])}`);
        if (b) return P(`saving ${b[1]}`, `ahorro de ${b[1]}`);
        if (c) return P(`${c[1]} per video`, `${c[1]} por video`);
        if (e) return P(`from ${e[1]}`, `desde ${e[1]}`);
        return traduz(p);
      });
      return r.some((x) => x) ? r.map((x, i) => x || partes[i]).join(" · ") : null;
    }],
    [/^(\d+) vídeos?$/, (m) => P(`${m[1]} videos`, `${m[1]} videos`)],
    [/^\+(\d+) (vendid[ao]s)$/, (m) => P(`${m[1]}+ sold`, `+${m[1]} vendidos`)],
    [/^Assistir vídeo (.+) para (.+)$/, (m) => P(`Watch ${traduz(m[1]) || m[1]} video for ${m[2]}`, `Ver video ${traduz(m[1]) || m[1]} para ${m[2]}`)],
    [/^Vídeo (.+) para (.+)$/, (m) => P(`${T(m[1])} video for ${m[2]}`, `Video ${T(m[1])} para ${m[2]}`)],
    [/^Assistir: (.+) \((\S+(?: Mil)?) (.+)\)$/, (m) => P(`Watch: ${T(m[1])} (${T(m[2])} ${T(m[3])})`, `Ver: ${T(m[1])} (${T(m[2])} ${T(m[3])})`)],
    [/^Capa do vídeo (\d+)$/, (m) => P(`Video cover ${m[1]}`, `Portada del video ${m[1]}`)],
    [/^Cenário: (.+)$/, (m) => P(`Setting: ${T(m[1])}`, `Escenario: ${T(m[1])}`)],
    [/^publicado em (.+)$/, (m) => P(`published ${T(m[1])}`, `publicado el ${T(m[1])}`)],
    [/^com (@\S+)$/, (m) => P(`with ${m[1]}`, `con ${m[1]}`)],
    [/^(\d+) de (\d+)$/, (m) => P(`${m[1]} of ${m[2]}`, `${m[1]} de ${m[2]}`)],
    /* Números: em inglês, vírgula e ponto trocam de lugar */
    [/^(\+?)(R\$ )?(\d[\d.,]*)( ?(?:mil|mi|M|%\+?|\+))?$/, (m) => {
      const suf = m[4] || "";
      if (I) return suf.trim() === "mi" ? `${m[1]}${m[2] || ""}${m[3]} M` : null;
      const n = m[3].replace(/[.,]/g, (c) => (c === "." ? "," : "."));
      const s = suf.trim() === "mil" ? "K" : suf.trim() === "mi" ? "M" : suf.trim();
      return `${m[1]}${m[2] || ""}${n}${s}`;
    }]
  ];

  function traduz(texto) {
    const n = norm(texto);
    if (!n) return null;
    if (D[n]) return D[n][I];
    for (const [re, fn] of PADROES) {
      const m = n.match(re);
      if (m) return fn(m);
    }
    return null;
  }

  const feito = new WeakMap(); /* o que este arquivo já escreveu, para não traduzir duas vezes */
  const PULAR = "script,style,noscript,.idiomas,.logo";
  function noTexto(no) {
    const pai = no.parentElement;
    if (!pai || pai.closest(PULAR) || feito.get(no) === no.nodeValue) return;
    const r = traduz(no.nodeValue);
    if (r == null || r === norm(no.nodeValue)) return;
    const antes = no.nodeValue.match(/^\s*/)[0], depois = no.nodeValue.match(/\s*$/)[0];
    const novo = antes + r + depois;
    feito.set(no, novo);
    no.nodeValue = novo;
  }
  const ATRIBUTOS = ["aria-label", "alt", "placeholder", "title"];
  const feitoAttr = new WeakMap();
  function atributos(el) {
    if (el.closest(".idiomas")) return;
    ATRIBUTOS.forEach((a) => {
      const v = el.getAttribute(a);
      if (!v) return;
      const ja = feitoAttr.get(el) || {};
      if (ja[a] === v) return;
      const r = traduz(v);
      if (r == null || r === v) return;
      ja[a] = r;
      feitoAttr.set(el, ja);
      el.setAttribute(a, r);
    });
  }
  function varrer(raiz) {
    if (raiz.nodeType === 3) return noTexto(raiz);
    if (raiz.nodeType !== 1) return;
    atributos(raiz);
    raiz.querySelectorAll("[aria-label],[alt],[placeholder],[title]").forEach(atributos);
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    const nos = [];
    while (w.nextNode()) nos.push(w.currentNode);
    nos.forEach(noTexto);
  }

  document.documentElement.lang = lang;
  document.title = P("Mônica Masso | Creator Portfolio", "Mônica Masso | Portafolio Creator");
  /* Os botões de WhatsApp já abrem com a mensagem no idioma escolhido */
  const ola = P("Hi, Mônica! I saw your portfolio and would like to talk about a project.", "¡Hola, Mônica! Vi tu portafolio y quiero hablar sobre un proyecto.");
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach((a) => { a.href = a.href.split("?")[0] + "?text=" + encodeURIComponent(ola); });
  varrer(document.body);
  new MutationObserver((lista) => {
    lista.forEach((m) => {
      if (m.type === "childList") m.addedNodes.forEach(varrer);
      else if (m.type === "characterData") noTexto(m.target);
      else atributos(m.target);
    });
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
})();
