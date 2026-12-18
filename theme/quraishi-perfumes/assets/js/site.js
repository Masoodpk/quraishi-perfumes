/**
 * Quraishi Perfumes front-end behaviour.
 * Menus and filters, WhatsApp order messages, quantity controls, cart feedback.
 */
( function () {
	'use strict';

	var QP = window.QP || { i18n: {} };
	var $ = window.jQuery;
	var doc = document;

	doc.documentElement.classList.add( 'qp-js' );

	function qs( sel, root ) {
		return ( root || doc ).querySelector( sel );
	}
	function qsa( sel, root ) {
		return Array.prototype.slice.call( ( root || doc ).querySelectorAll( sel ) );
	}

	/* ------------------------------------------------------------------
	 * Toast
	 * ---------------------------------------------------------------- */
	var toastTimer;
	function toast( text, linkText, linkUrl ) {
		var el = qs( '.qp-toast' );
		if ( ! el ) {
			return;
		}
		el.textContent = text;
		if ( linkText && linkUrl ) {
			var a = doc.createElement( 'a' );
			a.href = linkUrl;
			a.textContent = linkText;
			el.appendChild( a );
		}
		el.hidden = false;
		// Force reflow so the transition runs each time.
		void el.offsetWidth;
		el.classList.add( 'is-on' );
		clearTimeout( toastTimer );
		toastTimer = setTimeout( function () {
			el.classList.remove( 'is-on' );
			setTimeout( function () {
				el.hidden = true;
			}, 300 );
		}, 4200 );
	}

	/* ------------------------------------------------------------------
	 * Panels: mobile menu, search, filters
	 * ---------------------------------------------------------------- */
	var panels = {
		nav: '#qp-drawer',
		search: '#qp-search',
		filters: '#qp-filters'
	};
	var openName = null;
	var lastTrigger = null;

	function setExpanded( name, value ) {
		qsa( '[data-qp-open="' + name + '"]' ).forEach( function ( btn ) {
			btn.setAttribute( 'aria-expanded', value ? 'true' : 'false' );
		} );
	}

	function closePanel() {
		if ( ! openName ) {
			return;
		}
		var el = qs( panels[ openName ] );
		if ( el ) {
			if ( openName === 'filters' ) {
				el.classList.remove( 'is-open' );
			} else {
				el.hidden = true;
			}
		}
		setExpanded( openName, false );
		doc.documentElement.classList.remove( 'qp-lock' );
		openName = null;
		if ( lastTrigger ) {
			lastTrigger.focus();
		}
	}

	function openPanel( name, trigger ) {
		if ( openName === name ) {
			closePanel();
			return;
		}
		closePanel();
		var el = qs( panels[ name ] );
		if ( ! el ) {
			return;
		}
		lastTrigger = trigger || null;
		openName = name;
		if ( name === 'filters' ) {
			el.classList.add( 'is-open' );
		} else {
			el.hidden = false;
		}
		setExpanded( name, true );
		if ( name !== 'search' ) {
			doc.documentElement.classList.add( 'qp-lock' );
		}
		var focusTarget = name === 'search' ? qs( 'input[type="search"]', el ) : qs( 'button, a, input, select', el );
		if ( focusTarget ) {
			focusTarget.focus();
		}
	}

	doc.addEventListener( 'click', function ( e ) {
		var opener = e.target.closest( '[data-qp-open]' );
		if ( opener ) {
			e.preventDefault();
			openPanel( opener.getAttribute( 'data-qp-open' ), opener );
			return;
		}
		if ( e.target.closest( '[data-qp-close]' ) ) {
			e.preventDefault();
			closePanel();
		}
	} );

	doc.addEventListener( 'keydown', function ( e ) {
		if ( e.key === 'Escape' ) {
			closePanel();
		}
	} );

	/* ------------------------------------------------------------------
	 * Catalogue: sorting and clean filter URLs
	 * ---------------------------------------------------------------- */
	var filterForm = qs( '#qp-filter-form' );
	var sortSelect = qs( '[data-qp-sort]' );

	function cleanAndSubmit( form ) {
		qsa( 'input, select', form ).forEach( function ( field ) {
			if ( field.type === 'checkbox' ) {
				return;
			}
			if ( field.value === '' || ( field.name === 'orderby' && field.value === 'menu_order' ) ) {
				field.disabled = true;
			}
		} );
		var search = qs( 'input[name="s"]', form );
		var type = qs( 'input[name="post_type"]', form );
		if ( search && type && search.disabled ) {
			type.disabled = true;
		}
	}

	if ( filterForm ) {
		filterForm.addEventListener( 'submit', function () {
			cleanAndSubmit( filterForm );
		} );
		if ( sortSelect ) {
			sortSelect.addEventListener( 'change', function () {
				var hidden = qs( '[data-qp-orderby]', filterForm );
				if ( hidden ) {
					hidden.value = sortSelect.value;
				}
				cleanAndSubmit( filterForm );
				filterForm.submit();
			} );
		}
	}

	// Restore fields if the visitor comes back with the browser Back button.
	window.addEventListener( 'pageshow', function () {
		if ( filterForm ) {
			qsa( 'input, select', filterForm ).forEach( function ( field ) {
				field.disabled = false;
			} );
		}
	} );

	/* ------------------------------------------------------------------
	 * Quantity minus / plus buttons
	 * ---------------------------------------------------------------- */
	function initQuantities( root ) {
		qsa( '.quantity', root ).forEach( function ( wrap ) {
			var input = qs( 'input.qty', wrap );
			if ( ! input || input.type === 'hidden' || wrap.classList.contains( 'qp-qty' ) ) {
				return;
			}
			wrap.classList.add( 'qp-qty' );
			[ [ 'minus', -1, '−' ], [ 'plus', 1, '+' ] ].forEach( function ( def ) {
				var btn = doc.createElement( 'button' );
				btn.type = 'button';
				btn.className = 'qp-qty__btn qp-qty__btn--' + def[ 0 ];
				btn.textContent = def[ 2 ];
				btn.setAttribute( 'aria-label', def[ 1 ] < 0 ? 'Decrease quantity' : 'Increase quantity' );
				btn.addEventListener( 'click', function () {
					var step = parseFloat( input.step ) || 1;
					var min = input.min !== '' ? parseFloat( input.min ) : 0;
					var max = input.max !== '' ? parseFloat( input.max ) : Infinity;
					var value = ( parseFloat( input.value ) || 0 ) + def[ 1 ] * step;
					value = Math.min( max, Math.max( min, value ) );
					if ( String( value ) !== input.value ) {
						input.value = value;
						input.dispatchEvent( new Event( 'change', { bubbles: true } ) );
					}
				} );
				if ( def[ 1 ] < 0 ) {
					wrap.insertBefore( btn, wrap.firstChild );
				} else {
					wrap.appendChild( btn );
				}
			} );
		} );
	}
	initQuantities( doc );

	/* ------------------------------------------------------------------
	 * Cart page: apply quantity changes automatically
	 * ---------------------------------------------------------------- */
	var cartTimer;
	doc.addEventListener( 'change', function ( e ) {
		if ( ! e.target.matches || ! e.target.matches( '.woocommerce-cart-form input.qty' ) ) {
			return;
		}
		clearTimeout( cartTimer );
		cartTimer = setTimeout( function () {
			var btn = qs( '.woocommerce-cart-form button[name="update_cart"]' );
			if ( btn ) {
				btn.disabled = false;
				btn.removeAttribute( 'aria-disabled' );
				btn.click();
			}
		}, 500 );
	} );

	doc.addEventListener( 'click', function ( e ) {
		if ( e.target.closest( '.qp-wa-cart' ) ) {
			var after = qs( '.qp-cart-after' );
			if ( after ) {
				after.hidden = false;
			}
		}
	} );

	/* ------------------------------------------------------------------
	 * Product page: WhatsApp order message
	 * ---------------------------------------------------------------- */
	var currentVariation = null;

	function formatPrice( amount ) {
		var n = Number( amount );
		if ( ! isFinite( n ) ) {
			return '';
		}
		var decimals = parseInt( QP.decimals, 10 ) || 0;
		return ( QP.currency || '' ) + n.toLocaleString( 'en-IN', {
			minimumFractionDigits: decimals,
			maximumFractionDigits: decimals
		} );
	}

	function chosenSize( form ) {
		var parts = [];
		qsa( '.variations select', form ).forEach( function ( select ) {
			var option = select.options[ select.selectedIndex ];
			if ( option && select.value ) {
				parts.push( option.text.trim() );
			}
		} );
		return parts.join( ', ' );
	}

	function buildProductMessage( btn ) {
		var t = QP.i18n;
		var form = qs( '.qp-product form.cart' );
		var qtyInput = form ? qs( 'input.qty', form ) : null;
		var qty = qtyInput ? Math.max( 1, parseInt( qtyInput.value, 10 ) || 1 ) : 1;
		var type = btn.getAttribute( 'data-type' );
		var size = btn.getAttribute( 'data-size' ) || '';
		var price = btn.getAttribute( 'data-price' );

		if ( type === 'variable' ) {
			if ( ! form || ! currentVariation ) {
				return null;
			}
			size = chosenSize( form );
			price = currentVariation.display_price;
		}

		var lines = [ QP.greeting || '', '', t.intro, '', t.product + ': ' + btn.getAttribute( 'data-name' ) ];
		if ( size ) {
			lines.push( t.size + ': ' + size );
		}
		if ( price !== '' && price !== null ) {
			lines.push( t.price + ': ' + formatPrice( price ) );
		}
		lines.push( t.quantity + ': ' + qty );
		lines.push( t.link + ': ' + btn.getAttribute( 'data-url' ) );
		lines.push( '', t.closing );
		return lines.join( '\n' );
	}

	doc.addEventListener( 'click', function ( e ) {
		var btn = e.target.closest( '.qp-wa-order' );
		if ( ! btn ) {
			return;
		}
		var message = buildProductMessage( btn );
		if ( message === null ) {
			e.preventDefault();
			toast( QP.i18n.choose );
			var chooser = qs( '.qp-product .variations' );
			if ( chooser ) {
				chooser.scrollIntoView( { behavior: 'smooth', block: 'center' } );
				var first = qs( '.qp-swatch:not([disabled])', chooser ) || qs( 'select', chooser );
				if ( first ) {
					first.focus( { preventScroll: true } );
				}
			}
			return;
		}
		// Set the link just before the browser follows it, so WhatsApp opens
		// as a normal link (no pop-up blocker involved).
		btn.href = QP.waBase + '?text=' + encodeURIComponent( message );
	} );

	/* ------------------------------------------------------------------
	 * Product page: sizes as tappable buttons (the dropdown stays in the
	 * page, hidden, so WooCommerce keeps doing the variation work)
	 * ---------------------------------------------------------------- */
	var swatchSyncs = [];

	function syncSwatches() {
		swatchSyncs.forEach( function ( fn ) {
			fn();
		} );
	}

	function initSwatches( form ) {
		var selects = qsa( '.variations select', form );
		var variations = null;
		try {
			variations = JSON.parse( form.getAttribute( 'data-product_variations' ) );
		} catch ( err ) {
			variations = null;
		}

		selects.forEach( function ( select ) {
			if ( select.getAttribute( 'data-qp-swatched' ) ) {
				return;
			}
			select.setAttribute( 'data-qp-swatched', '1' );
			var attr = select.getAttribute( 'data-attribute_name' ) || select.name;
			var group = doc.createElement( 'div' );
			group.className = 'qp-swatches';
			group.setAttribute( 'role', 'group' );
			var label = select.id ? qs( 'label[for="' + select.id + '"]', form ) : null;
			if ( label ) {
				label.id = label.id || select.id + '-label';
				group.setAttribute( 'aria-labelledby', label.id );
			}

			Array.prototype.forEach.call( select.options, function ( opt ) {
				if ( ! opt.value ) {
					return;
				}
				var btn = doc.createElement( 'button' );
				btn.type = 'button';
				btn.className = 'qp-swatch';
				btn.setAttribute( 'data-value', opt.value );
				btn.setAttribute( 'aria-pressed', 'false' );
				var name = doc.createElement( 'span' );
				name.className = 'qp-swatch__name';
				name.textContent = opt.text.trim();
				btn.appendChild( name );

				// One size choice (the usual case): show each size's price.
				if ( selects.length === 1 && Array.isArray( variations ) ) {
					var matches = variations.filter( function ( v ) {
						return v.attributes && v.attributes[ attr ] === opt.value;
					} );
					var note = doc.createElement( 'span' );
					note.className = 'qp-swatch__price';
					var inStock = matches.some( function ( v ) {
						return v.is_in_stock;
					} );
					if ( matches.length && ! inStock ) {
						note.textContent = QP.i18n.soldOut;
						btn.classList.add( 'is-out' );
					} else if ( matches.length ) {
						note.textContent = formatPrice( Math.min.apply( null, matches.map( function ( v ) {
							return Number( v.display_price );
						} ) ) );
					}
					if ( note.textContent ) {
						btn.appendChild( note );
					}
				}

				btn.addEventListener( 'click', function () {
					if ( btn.disabled ) {
						return;
					}
					if ( $ ) {
						$( select ).val( opt.value ).trigger( 'change' );
					} else {
						select.value = opt.value;
						select.dispatchEvent( new Event( 'change', { bubbles: true } ) );
					}
					syncSwatches();
				} );
				group.appendChild( btn );
			} );

			select.classList.add( 'qp-select-hidden' );
			select.setAttribute( 'tabindex', '-1' );
			select.setAttribute( 'aria-hidden', 'true' );
			select.parentNode.insertBefore( group, select );

			swatchSyncs.push( function () {
				qsa( '.qp-swatch', group ).forEach( function ( btn ) {
					var value = btn.getAttribute( 'data-value' );
					var on = select.value === value;
					var option = null;
					Array.prototype.forEach.call( select.options, function ( o ) {
						if ( o.value === value ) {
							option = o;
						}
					} );
					btn.setAttribute( 'aria-pressed', on ? 'true' : 'false' );
					btn.classList.toggle( 'is-on', on );
					btn.disabled = ! option || option.disabled;
				} );
			} );
		} );
		syncSwatches();

		// A perfume with a single size: choose it for the customer.
		if ( selects.length === 1 && $ ) {
			var real = Array.prototype.filter.call( selects[ 0 ].options, function ( o ) {
				return o.value;
			} );
			if ( real.length === 1 && ! selects[ 0 ].value ) {
				$( function () {
					setTimeout( function () {
						$( selects[ 0 ] ).val( real[ 0 ].value ).trigger( 'change' );
						syncSwatches();
					}, 0 );
				} );
			}
		}
	}
	qsa( '.qp-product .variations_form' ).forEach( initSwatches );

	// Price at the top follows the chosen size.
	var topPrice = qs( '.qp-product__price .price' );
	var topPriceHtml = topPrice ? topPrice.innerHTML : '';

	if ( $ ) {
		$( doc ).on( 'found_variation', '.variations_form', function ( event, variation ) {
			currentVariation = variation;
			var stickyPrice = qs( '.qp-sticky__price' );
			var html = variation.price_html ? $( '<div>' ).html( variation.price_html ).find( '.price' ).html() || '' : '';
			if ( ! html && variation.display_price !== undefined ) {
				html = formatPrice( variation.display_price );
			}
			if ( html && topPrice ) {
				topPrice.innerHTML = html;
			}
			if ( html && stickyPrice ) {
				stickyPrice.innerHTML = html;
			}
		} );
		$( doc ).on( 'reset_data hide_variation', '.variations_form', function () {
			currentVariation = null;
			if ( topPrice ) {
				topPrice.innerHTML = topPriceHtml;
			}
			var stickyPrice = qs( '.qp-sticky__price' );
			if ( stickyPrice ) {
				stickyPrice.innerHTML = topPriceHtml;
			}
		} );
		$( doc ).on( 'woocommerce_update_variation_values reset_data found_variation check_variations', '.variations_form', function () {
			setTimeout( syncSwatches, 0 );
		} );

		// Cart feedback.
		$( doc.body ).on( 'added_to_cart', function () {
			toast( QP.i18n.added, QP.i18n.viewCart, QP.cartUrl );
		} );
		$( doc.body ).on( 'updated_cart_totals updated_wc_div', function () {
			initQuantities( doc );
			initCartBar();
		} );
	}

	/* ------------------------------------------------------------------
	 * Bottom bars on phones. Product page: the order bar shows from the
	 * start and steps aside only while the main order button is on screen.
	 * Cart: count, total and order button, hidden while the totals box is
	 * on screen.
	 * ---------------------------------------------------------------- */
	function watchBar( bar, target ) {
		if ( ! bar || ! target || ! ( 'IntersectionObserver' in window ) ) {
			return null;
		}
		var observer = new IntersectionObserver( function ( entries ) {
			var show = ! entries[ 0 ].isIntersecting;
			bar.classList.toggle( 'is-on', show );
			doc.body.classList.toggle( 'qp-has-sticky', show );
		}, { rootMargin: '0px 0px -80px 0px' } ); // The bar's own height: hide it only once the real button is clear of it.
		observer.observe( target );
		return observer;
	}

	watchBar( qs( '[data-qp-sticky]' ), qs( '.qp-buy .qp-wa-order' ) );

	var cartObserver = null;
	function initCartBar() {
		if ( cartObserver ) {
			cartObserver.disconnect();
		}
		doc.body.classList.remove( 'qp-has-sticky' );
		cartObserver = watchBar( qs( '[data-qp-cartbar]' ), qs( '.wc-proceed-to-checkout .qp-btn' ) );
	}
	initCartBar();

	/* ------------------------------------------------------------------
	 * Share a perfume: the phone's share sheet, or WhatsApp as fallback
	 * ---------------------------------------------------------------- */
	doc.addEventListener( 'click', function ( e ) {
		var link = e.target.closest( '[data-qp-share]' );
		if ( ! link || ! navigator.share ) {
			return;
		}
		e.preventDefault();
		navigator.share( {
			title: link.getAttribute( 'data-title' ),
			url: link.getAttribute( 'data-url' )
		} ).catch( function () {} );
	} );

	/* ------------------------------------------------------------------
	 * Newsletter
	 * ---------------------------------------------------------------- */
	qsa( '[data-qp-news]' ).forEach( function ( form ) {
		form.addEventListener( 'submit', function ( e ) {
			e.preventDefault();
			var msg = qs( '.qp-news__msg', form );
			var email = qs( 'input[type="email"]', form );
			var button = qs( 'button', form );
			if ( ! email.value || ! email.checkValidity() ) {
				msg.textContent = email.validationMessage || QP.i18n.error;
				email.focus();
				return;
			}
			var data = new FormData( form );
			data.append( 'action', 'qp_subscribe' );
			button.disabled = true;
			fetch( QP.ajax, { method: 'POST', body: data, credentials: 'same-origin' } )
				.then( function ( res ) {
					return res.json();
				} )
				.then( function ( json ) {
					if ( json && json.success ) {
						msg.textContent = QP.i18n.subscribed;
						form.reset();
					} else {
						msg.textContent = ( json && json.data && json.data.message ) || QP.i18n.error;
					}
				} )
				.catch( function () {
					msg.textContent = QP.i18n.error;
				} )
				.then( function () {
					button.disabled = false;
				} );
		} );
	} );

	/* ------------------------------------------------------------------
	 * Gentle reveal on scroll (skipped when reduced motion is requested)
	 * ---------------------------------------------------------------- */
	var reduce = window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	if ( ! reduce && 'IntersectionObserver' in window ) {
		var targets = qsa( '.qp-main--home .qp-section' );
		if ( targets.length ) {
			var io = new IntersectionObserver( function ( entries ) {
				entries.forEach( function ( entry ) {
					if ( entry.isIntersecting ) {
						entry.target.classList.add( 'is-in' );
						io.unobserve( entry.target );
					}
				} );
			}, { rootMargin: '0px 0px -8% 0px' } );
			targets.forEach( function ( el ) {
				el.classList.add( 'qp-reveal' );
				io.observe( el );
			} );
		}
	}
}() );
