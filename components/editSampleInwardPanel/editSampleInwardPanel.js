var multipartFile = '';
var selectedLabSampleId = '';
var selectedFieldSampleId = '';
var currentFieldParameterId = '';
let currentCoreId = "";
let emailAttachmentPath = '/lb/print_report?id=' + currentRequestId + '&reportId=xx&type=report';
var isInEditMode = false;
$(document).ready(function () {
    $('#deleteWitnessItemBtn').prop('disabled', true);
    $('#deleteCoresItemBtn').prop('disabled', true);
    $('#deleteRequestBtn').on('click', function () {
        MODALUTIL.confirmationModal('Cancel Confirmation', '', 'This will cancel the sample request and you won\'t be able to see it in the list. Proceed?', deleteSampleRequestCallback);
    });
    $('#printBtnGroup').on('click', '.printRequestBtn', function () {
        var formatId = $(this).attr('id');
        var formatName = $(this).text().toLowerCase();
        var formatType = '';
        if (formatName.includes('analysis') && formatName.includes('report')) {
            formatType = 'report';
        } else if (formatName.includes('jobcard')) {
            formatType = 'jobcard';
        } else {
            formatType = 'other';
        }
        JSUTIL.openInNewTab('/lb/print_report?id=' + currentRequestId + '&reportId=' + formatId + '&type=' + formatType);
    });
    $('.exportCsvBtn').on('click', function () {
        exportToExcel();
    });
    $('.serviceSelectInput2').on('keyup', function () {
        var searchParam = $('.serviceSelectInput2').val();
        if (searchParam.length > 2) {
            var getUrl = JSUTIL.getUrl('/sales/customer/search?searchParam=' + searchParam);
            JSUTIL.callAJAXGet(getUrl, afterCustomerSearchHandle1);
        }
    });
    $('.serviceSelectInput2').typeahead({
        source: [],
        updater: function (selection) {
            console.info(selection);
            if (selection.id) {
                // FIX: Use the correct ID that matches your HTML
                $('#editCustomerIdField').val(selection.id);
                JSUTIL.startSpinner();
                var postUrl = '/sales/customer/contacts?id=' + selection.id;
                JSUTIL.callAJAXGet(postUrl, contactCustomer1, null);
            }
            return selection.name;
        }
    });
    $('#printBtnGroup').on('click', '#printJobcardBtn', function () {
        JSUTIL.openInNewTab('/lb/print_report?id=' + currentRequestId + '&reportId=xx&type=jobcard');
    });
    $('#printBtnGroup').on('click', '#printRawDataSheetBtn', function () {
        JSUTIL.openInNewTab('/lb/print_report?id=' + currentRequestId + '&reportId=xx&type=rds');
    });
    $('#printBtnGroup').on('click','#printSampleRequestBtn',function(){
       $.each(currentPrintFormatList,function(i,format){
        if(format.name == "Test Request Form"){
            JSUTIL.openInNewTab('/lb/print_report?id=' + currentRequestId + '&reportId='+format.id+'&type=other');    
        }
       })
    })
    $('#hardDeleteRequestBtn').on('click', function () {
        MODALUTIL.confirmationModal('Delete Confirmation', '', 'This will delete the sample request and you won\'t be able to retrieve it. Proceed?', hardDeleteSampleRequestCallback);
    });
    $('.labSampleEditBtn').on('click', function () {
        isInEditMode = true;
        $('.editRecordInput').prop('disabled', false);
        $('.editRecordInput').prop('readonly', false);
        $('.serviceSelectInput2').prop('readonly', false);
        $('.labSampleEditBtn').hide();
        $('.updateSampleRequestBtn').show();
    });
    $('.updateSampleRequestBtn').on('click', function () {
        isInEditMode = false;
        JSUTIL.startSpinner();
        JSUTIL.callAJAXFormPost('editRequestForm', saveSampleRequestUpdateCallback);
    });
    $('#auditTrailBtn').on('click', function () {
        var postUrl = JSUTIL.getUrl('/audit/trail?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, getAuditTrailCallback, null);
    });
    $('#sendToQcBtn').on('click', function () {
        var postUrl = JSUTIL.getUrl('/lb/to_qc?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, toQcCallback);
    });
    $('#sendToQcAgainBtn').on('click', function () {
        var postUrl = JSUTIL.getUrl('/lb/to_qc_after_review?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, toQcCallback);
    });
    if (typeof FOX === 'undefined') {
        window.FOX = {};
    }
    // $('#printAnalysisReportBtn').on('click', function() {
    //     const reportUrl = '/lb/print_report?id=' + currentRequestId + '&reportId=xx&type=report';
    //     const markupUrl = '/lb/print_report_markup?id=' + currentRequestId + '&reportId=xx&type=report';
    //     const dataUrl = '/lb/print_report_data?id=' + currentRequestId;
    //     const uploadUrl = '/lb/approvals/upload_report2';
    //     console.log('Loading data from:', dataUrl);

    //     // Create report panel and add to DOM (keep your existing panel creation code)
    //     const reportPanel = $(`
    //         <div id="analysisReportPanel" class="analysis-report-container" style="
    //             position: fixed;
    //             top: 0;
    //             left: 0;
    //             width: 100%;
    //             height: 100%;
    //             background: white;
    //             z-index: 9999;
    //             overflow: hidden;
    //             display: flex;
    //             flex-direction: column;
    //         ">
    //             <!-- Top Bar content remains the same -->
    //             <div class="top-bar" style="
    //                 display: flex;
    //                 justify-content: space-between;
    //                 align-items: center;
    //                 background-color: #333;
    //                 color: white;
    //                 padding: 1rem 2rem;
    //                 box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    //             ">
    //                 <h1 style="font-size: 1.5rem; margin: 0;">Analysis Report</h1>

    //                 <div class="buttons" style="display: flex; gap: 1rem;">
    //                     <!-- Buttons remain the same -->
    //                     <button id="savePdfBtn" class="btn btn-save" style="
    //                         font-family: 'Open Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
    //                         background-color: #673AB7;
    //                         color: white;
    //                         border: none;
    //                         padding: 0.5rem 1rem;
    //                         border-radius: 4px;
    //                         cursor: pointer;
    //                         display: flex;
    //                         align-items: center;
    //                         gap: 0.5rem;
    //                     ">
    //                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    //                             <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
    //                             <polyline points="17 21 17 13 7 13 7 21"></polyline>
    //                             <polyline points="7 3 7 8 15 8"></polyline>
    //                         </svg> 
    //                         Save PDF
    //                     </button>

    //                     <button id="downloadPdfBtn" class="btn btn-download" style="
    //                         font-family: 'Open Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
    //                         background-color: #2196F3;
    //                         color: white;
    //                         border: none;
    //                         padding: 0.5rem 1rem;
    //                         border-radius: 4px;
    //                         cursor: pointer;
    //                         display: flex;
    //                         align-items: center;
    //                         gap: 0.5rem;
    //                     ">
    //                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    //                             <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
    //                             <polyline points="7 10 12 15 17 10"></polyline>
    //                             <line x1="12" y1="15" x2="12" y2="3"></line>
    //                         </svg> 
    //                         Download PDF
    //                     </button>

    //                     <button id="printReportBtn" class="btn" style="
    //                         font-family: 'Open Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
    //                         background-color: #4CAF50;
    //                         color: white;
    //                         border: none;
    //                         padding: 0.5rem 1rem;
    //                         border-radius: 4px;
    //                         cursor: pointer;
    //                         display: flex;
    //                         align-items: center;
    //                         gap: 0.5rem;
    //                     ">
    //                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    //                             <polyline points="6 9 6 2 18 2 18 9"></polyline>
    //                             <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
    //                             <rect x="6" y="14" width="12" height="8"></rect>
    //                         </svg> 
    //                         Print
    //                     </button>

    //                     <button id="closeReportBtn" class="btn" style="
    //                         font-family: 'Open Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
    //                         background-color: grey;
    //                         color: white;
    //                         border: none;
    //                         padding: 0.5rem 1rem;
    //                         border-radius: 4px;
    //                         cursor: pointer;
    //                         display: flex;
    //                         align-items: center;
    //                         gap: 0.5rem;
    //                     ">
    //                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    //                             <line x1="18" y1="6" x2="6" y2="18"></line>
    //                             <line x1="6" y1="6" x2="18" y2="18"></line>
    //                         </svg> 
    //                         Close
    //                     </button>
    //                 </div>
    //             </div>

    //             <!-- Content Area - same as original -->
    //             <div id="reportContent" class="content" style="
    //                 flex: 1;
    //                 overflow: auto;
    //                 width: 100%;
    //                 padding: 20px;
    //                 background-color: white;
    //             ">
    //                 <div class="loading-state" style="text-align: center; padding: 2rem;">
    //                     <i class="fa fa-spinner fa-spin fa-3x" style="color: #333;"></i>
    //                     <p>Loading report preview...</p>    
    //                 </div>
    //             </div>
    //         </div>
    //     `);

    //     // Append styles (same as original)
    //     $('head').append(`
    //         <style id="report-print-styles">
    //             @media print {
    //                 @page {
    //                     size: auto;
    //                     margin: 0.75in 0.75in 0.75in 0.75in; /* Top, Right, Bottom, Left margins */
    //                 }

    //                 #analysisReportPanel .top-bar { display: none !important; }
    //                 #analysisReportPanel .content { 
    //                     padding: 0 !important; 
    //                     width: 100% !important;
    //                     height: auto !important;
    //                     max-width: 100% !important;
    //                 }

    //                 body, html { 
    //                     background-color: white !important; 
    //                     height: auto !important; 
    //                     overflow: visible !important; 
    //                     margin: 0 !important;
    //                     padding: 0 !important;
    //                 }

    //                 #analysisReportPanel { 
    //                     position: static !important; 
    //                     overflow: visible !important; 
    //                     height: auto !important;
    //                     width: 100% !important;
    //                 }

    //                 .page-break { page-break-after: always !important; }

    //                 /* Add a wrapper div for content if needed */
    //                 #reportContent {
    //                     margin: 0 auto !important;
    //                     width: 100% !important;
    //                 }

    //                 /* Style for tables and other elements */
    //                 table {
    //                     width: 100% !important;
    //                     page-break-inside: auto !important;
    //                 }

    //                 tr {
    //                     page-break-inside: avoid !important;
    //                     page-break-after: auto !important;
    //                 }

    //                 /* Table styling */
    //                 th, td {
    //                     padding: 8px !important;
    //                     border: 1px solid #ddd !important;
    //                     text-align: left !important;
    //                 }

    //                 th {
    //                     background-color: #f2f2f2 !important;
    //                 }

    //                 /* Ensure images don't overflow */
    //                 img {
    //                     max-width: 100% !important;
    //                 }

    //                 /* Additional report element styling */
    //                 h1, h2, h3, h4, h5, h6 {
    //                     margin-top: 1.5rem !important;
    //                     margin-bottom: 1rem !important;
    //                     page-break-after: avoid !important;
    //                 }

    //                 p {
    //                     margin-bottom: 1rem !important;
    //                 }

    //                 ul, ol {
    //                     margin-bottom: 1rem !important;
    //                     padding-left: 2rem !important;
    //                 }
    //             }

    //             /* Non-print styles to enhance report display */
    //             #reportContent .report-content-wrapper {
    //                 font-family: Arial, sans-serif;
    //                 line-height: 1.5;
    //                 color: #333;
    //                 max-width: 100%;
    //                 margin: 0 auto;
    //                 padding: 20px;
    //             }

    //             #reportContent table {
    //                 width: 100%;
    //                 border-collapse: collapse;
    //                 margin: 1rem 0;
    //             }

    //             #reportContent th, #reportContent td {
    //                 padding: 8px;
    //                 border: 1px solid #ddd;
    //                 text-align: left;
    //             }

    //             #reportContent th {
    //                 background-color: #f2f2f2;
    //             }

    //             #reportContent h1, #reportContent h2, #reportContent h3, 
    //             #reportContent h4, #reportContent h5, #reportContent h6 {
    //                 margin-top: 1.5rem;
    //                 margin-bottom: 1rem;
    //             }

    //             #reportContent p {
    //                 margin-bottom: 1rem;
    //             }

    //             #reportContent ul, #reportContent ol {
    //                 margin-bottom: 1rem;
    //                 padding-left: 2rem;
    //             }

    //             #reportContent img {
    //                 max-width: 100%;
    //                 height: auto;
    //             }
    //         </style>
    //     `);

    //     // Add to DOM
    //     $('body').append(reportPanel);

    //     // Create variables to track content status
    //     let usingFallbackContent = false;
    //     let fallbackContentHtml = null;
    //     let reportData = null;

    //     // Function to load markup and create content with the data
    //     function loadMarkupAndCreateContent() {
    //         console.log('Loading markup from:', markupUrl);

    //         // Now that we have the data, load the markup
    //         JSUTIL.callAJAXGetMarkup(
    //             markupUrl,
    //             function(markup) {
    //                 console.log('Report markup loaded successfully');

    //                 try {
    //                     console.log('Processing markup with data');

    //                     // Create the content wrapper
    //                     const contentWrapper = document.createElement('div');
    //                     contentWrapper.className = 'report-content-wrapper';
    //                     contentWrapper.style.cssText = 'font-family: Arial, sans-serif; line-height: 1.5; color: #333; max-width: 100%; margin: 0 auto; padding: 20px;';

    //                     // Process the markup with the data
    //                     let processedMarkup = markup;
    //                     console.log("processedMarkup",processedMarkup)

    //                     // If we have data, apply it to the markup
    //                     if (reportData) {
    //                         // Process data into the markup
    //                         // This assumes the markup has placeholders that match data keys
    //                         Object.keys(reportData).forEach(key => {
    //                             const placeholder = new RegExp('\\{\\{' + key + '\\}\\}', 'g');
    //                             processedMarkup = processedMarkup.replace(placeholder, reportData[key]);
    //                         });
    //                     }
    //                     contentWrapper.innerHTML = processedMarkup;
    //                     $('#reportContent').empty();
    //                     document.getElementById('reportContent').appendChild(contentWrapper);

    //                     console.log('Content processed and appended to reportContent');
    //                     $('#reportContent img').each(function() {
    //                         if ($(this).attr('src') && $(this).attr('src').indexOf('/') !== 0 && 
    //                             $(this).attr('src').indexOf('http') !== 0) {
    //                             $(this).attr('src', '/' + $(this).attr('src'));
    //                         }
    //                     });
    //                     $('#reportContent table').css({
    //                         'width': '100%',
    //                         'border-collapse': 'collapse',
    //                         'margin': '1rem 0'
    //                     });

    //                     $('#reportContent th, #reportContent td').css({
    //                         'padding': '8px',
    //                         'border': '1px solid #ddd',
    //                         'text-align': 'left'
    //                     });

    //                     $('#reportContent th').css({
    //                         'background-color': '#f2f2f2'
    //                     });

    //                     fallbackContentHtml = $('#reportContent').html();
    //                     usingFallbackContent = true;

    //                 } catch (e) {
    //                     console.error('Error processing report content:', e);
    //                     $('#reportContent').html(`
    //                         <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #333; padding: 20px;">
    //                             <p>An error occurred while displaying the content.</p>
    //                             <div style="white-space: pre-wrap; background: #f5f5f5; padding: 10px; border: 1px solid #ddd; margin-top: 10px;">
    //                                 Error details: ${e.message}
    //                             </div>
    //                         </div>
    //                     `);
    //                     tryLoadIframeContent();
    //                 }
    //             },
    //             function() {
    //                 console.error('Failed to load report markup');
    //                 const errorContent = `
    //                     <div style="text-align: center; padding: 2rem;">
    //                         <div style="color: #e53935; font-size: 2rem; margin-bottom: 1rem;">
    //                             <i class="fa fa-exclamation-triangle" aria-hidden="true"></i>
    //                         </div>
    //                         <h2>Unable to Load Report</h2>
    //                         <p>There was a problem loading the report content. Please try again later or contact support.</p>
    //                     </div>
    //                 `;
    //                 fallbackContentHtml = errorContent;
    //                 usingFallbackContent = true;
    //                 $('#reportContent').html(errorContent);
    //                 tryLoadIframeContent();
    //             }
    //         );
    //     }

    //     // Function to try loading content via iframe as fallback
    //     function tryLoadIframeContent() {
    //         // Only try iframe if we don't have good content yet
    //         if (!usingFallbackContent) {
    //             console.log('Attempting to load report via iframe:', reportUrl);

    //             const reportIframe = $(`
    //                 <iframe 
    //                     id="reportIframe" 
    //                     src="${reportUrl}"
    //                     style="
    //                         width: 100%;
    //                         height: 100%;
    //                         border: none;
    //                         display: none;
    //                     "
    //                 ></iframe>
    //             `);

    //             $('#reportContent').append(reportIframe);
    //             reportIframe.on('load', function() {
    //                 $(this).show();
    //                 $('#reportContent .loading-state').hide();
    //                 try {
    //                     const iframeDoc = this.contentWindow.document || this.contentDocument;
    //                     if (!iframeDoc.body || iframeDoc.body.innerHTML.trim().length < 50) {
    //                         throw new Error('Empty content');
    //                     }
    //                     const printStyles = `
    //                         <style id="iframe-print-styles">
    //                             @media print {
    //                                 @page {
    //                                     size: auto;
    //                                     margin: 0.75in 0.75in 0.75in 0.75in;
    //                                 }

    //                                 body, html {
    //                                     margin: 0 !important;
    //                                     padding: 0 !important;
    //                                 }

    //                                 body > * {
    //                                     max-width: 100% !important;
    //                                     margin-left: auto !important;
    //                                     margin-right: auto !important;
    //                                 }

    //                                 table {
    //                                     width: 100% !important;
    //                                     page-break-inside: auto !important;
    //                                 }

    //                                 tr {
    //                                     page-break-inside: avoid !important;
    //                                     page-break-after: auto !important;
    //                                 }

    //                                 img {
    //                                     max-width: 100% !important;
    //                                 }
    //                             }
    //                         </style>
    //                     `;

    //                     // Append print styles to iframe head
    //                     $(iframeDoc.head).append(printStyles);

    //                 } catch (e) {
    //                     console.error('Error accessing iframe content:', e);
    //                 }
    //             });

    //             // Handle iframe error event
    //             reportIframe.on('error', function() {
    //                 console.error('Iframe failed to load');
    //             });
    //         }
    //     }

    //     // First, load the data
    //     JSUTIL.callAJAXGet(dataUrl,
    //         function(data) {
    //             console.log('Report data loaded successfully');
    //             reportData = data;
    //             FOX['reportData'] = data;
    //             console.log("Report data stored in FOX['reportData']. Access it in the console by typing FOX.reportData");

    //             // Now that we have the data, load the markup and content
    //             loadMarkupAndCreateContent();
    //         },
    //         function() {
    //             console.error('Failed to load report data');
    //             // Even if data fails, try to load the markup
    //             loadMarkupAndCreateContent();
    //         }
    //     );

    //     // Add all event handlers below (same as original)
    //     $('#closeReportBtn').on('click', function() {
    //         $('#analysisReportPanel').remove();
    //         $('#report-print-styles').remove();
    //     });

    //     $('#printReportBtn').on('click', function() {
    //         if (usingFallbackContent) {
    //             // Create a new hidden iframe for printing fallback content
    //             const printFrame = $('<iframe>', {
    //                 name: 'printFrame',
    //                 id: 'printFrame',
    //                 style: 'position:fixed; top:0; left:0; width:0; height:0; border:none; z-index:-999'
    //             }).appendTo('body');

    //             const frameDoc = printFrame[0].contentWindow || printFrame[0].contentDocument.document || printFrame[0].contentDocument;
    //             frameDoc.document.write(`
    //                 <!DOCTYPE html>
    //                 <html>
    //                 <head>
    //                     <title>Print Report</title>
    //                     <style>
    //                         @page {
    //                             size: auto;
    //                             margin: 0.75in 0.75in 0.75in 0.75in;
    //                         }
    //                         body {
    //                             font-family: Arial, sans-serif;
    //                             line-height: 1.5;
    //                             color: #333;
    //                         }
    //                         table {
    //                             width: 100%;
    //                             border-collapse: collapse;
    //                             page-break-inside: auto;
    //                             margin: 1rem 0;
    //                         }
    //                         th, td {
    //                             padding: 8px;
    //                             border: 1px solid #ddd;
    //                             text-align: left;
    //                         }
    //                         th {
    //                             background-color: #f2f2f2;
    //                         }
    //                         tr { page-break-inside: avoid; }
    //                         img { max-width: 100%; }
    //                         .page-break { page-break-after: always; }

    //                         /* Additional styling for report elements */
    //                         h1, h2, h3, h4, h5, h6 {
    //                             margin-top: 1.5rem;
    //                             margin-bottom: 1rem;
    //                             page-break-after: avoid;
    //                         }
    //                         p {
    //                             margin-bottom: 1rem;
    //                         }
    //                         ul, ol {
    //                             margin-bottom: 1rem;
    //                             padding-left: 2rem;
    //                         }

    //                         /* Custom classes that might be in the report */
    //                         .report-section {
    //                             margin-bottom: 2rem;
    //                             page-break-inside: avoid;
    //                         }
    //                         .report-header {
    //                             text-align: center;
    //                             margin-bottom: 2rem;
    //                         }
    //                     </style>
    //                 </head>
    //                 <body>
    //                     ${$('#reportContent').html()}
    //                 </body>
    //                 </html>
    //             `);

    //             frameDoc.document.close();

    //             setTimeout(function() {
    //                 frameDoc.focus();
    //                 frameDoc.print();

    //                 // Remove the print frame after printing
    //                 setTimeout(function() {
    //                     printFrame.remove();
    //                 }, 1000);
    //             }, 500);
    //         } else {
    //             // Handle iframe content printing
    //             const iframe = document.getElementById('reportIframe');
    //             if (iframe) {
    //                 try {
    //                     // Create a new hidden iframe specifically for printing
    //                     const printFrame = $('<iframe>', {
    //                         name: 'printFrame',
    //                         id: 'printFrame',
    //                         style: 'position:fixed; top:0; left:0; width:0; height:0; border:none; z-index:-999'
    //                     }).appendTo('body');

    //                     // Get content from the original iframe
    //                     const originalIframe = iframe.contentWindow || iframe.contentDocument;
    //                     if (!originalIframe || !originalIframe.document) {
    //                         throw new Error('Cannot access iframe content');
    //                     }

    //                     // Get the HTML content
    //                     const content = originalIframe.document.documentElement.innerHTML;

    //                     // Write to the print iframe
    //                     const frameDoc = printFrame[0].contentWindow || printFrame[0].contentDocument.document || printFrame[0].contentDocument;
    //                     frameDoc.document.write(`
    //                         <!DOCTYPE html>
    //                         <html>
    //                         <head>
    //                             <title>Print Report</title>
    //                             <style>
    //                                 @page {
    //                                     size: auto;
    //                                     margin: 0.75in 0.75in 0.75in 0.75in;
    //                                 }
    //                                 body {
    //                                     font-family: Arial, sans-serif;
    //                                     line-height: 1.5;
    //                                     color: #333;
    //                                 }
    //                                 table {
    //                                     width: 100%;
    //                                     border-collapse: collapse;
    //                                     page-break-inside: auto;
    //                                     margin: 1rem 0;
    //                                 }
    //                                 th, td {
    //                                     padding: 8px;
    //                                     border: 1px solid #ddd;
    //                                     text-align: left;
    //                                 }
    //                                 th {
    //                                     background-color: #f2f2f2;
    //                                 }
    //                                 tr { page-break-inside: avoid; }
    //                                 img { max-width: 100%; }
    //                                 .page-break { page-break-after: always; }

    //                                 /* Additional styling for report elements */
    //                                 h1, h2, h3, h4, h5, h6 {
    //                                     margin-top: 1.5rem;
    //                                     margin-bottom: 1rem;
    //                                     page-break-after: avoid;
    //                                 }
    //                                 p {
    //                                     margin-bottom: 1rem;
    //                                 }
    //                                 ul, ol {
    //                                     margin-bottom: 1rem;
    //                                     padding-left: 2rem;
    //                                 }
    //                             </style>
    //                         </head>
    //                         <body>
    //                             ${content}
    //                         </body>
    //                         </html>
    //                     `);

    //                     frameDoc.document.close();

    //                     // Print after a short delay to ensure content is loaded
    //                     setTimeout(function() {
    //                         frameDoc.focus();
    //                         frameDoc.print();

    //                         // Remove the print frame after printing
    //                         setTimeout(function() {
    //                             printFrame.remove();
    //                         }, 1000);
    //                     }, 500);
    //                 } catch (e) {
    //                     console.error('Error printing iframe content:', e);
    //                 }
    //             }
    //         }
    //     });

    //     $('#downloadPdfBtn').on('click', function() {
    //         if (usingFallbackContent) {
    //             // Create a PDF from the fallback content using html2pdf.js or other library
    //             if (typeof html2pdf !== 'undefined') {
    //                 const element = document.getElementById('reportContent');
    //                 const opt = {
    //                     margin: 1,
    //                     filename: 'report.pdf',
    //                     image: { type: 'jpeg', quality: 0.98 },
    //                     html2canvas: { scale: 2 },
    //                     jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    //                 };
    //                 html2pdf().set(opt).from(element).save();
    //             } else {
    //                 // If html2pdf is not available, try using browser's print-to-PDF feature
    //                 alert('PDF download library not available. Please use the Print button and save as PDF.');
    //                 window.print();
    //             }
    //         } else {
    //             // Use the URL parameter approach for downloading from the server
    //             window.location.href = reportUrl + '&format=pdf';
    //         }
    //     });

    //     $('#savePdfBtn').on('click', function() {
    //         PDFExport2.generateAndUpload({
    //             element: '#reportContent',
    //             reportId: currentRequestId,
    //             url: uploadUrl,
    //             margin: [0.5, 0.5, 0.5, 0.5],
    //             filename: 'MyPdf.pdf',
    //             image: { type: 'jpeg', quality: 0.98 },
    //             html2canvas: { scale: 2, useCORS: true },
    //             jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
    //             pagebreak: {
    //                 mode: ['css', 'legacy'],
    //                 avoid: '.no-break',
    //                 after: '.container'
    //             }
    //         });
    //     });

    //     // Add escape key handler to close panel
    //     $(document).on('keydown', function(e) {
    //         if (e.key === 'Escape' && $('#analysisReportPanel').length) {
    //             $('#closeReportBtn').click();
    //         }
    //     });
    // });

    $('#printAnalysisReportBtn').on('click', function () {
        JSUTIL.openInNewTab('/lb/print_report?id=' + currentRequestId + '&reportId=xx&type=report');
    });
    $('#emailAnalysisReportBtn').on('click', function () {
        if (companySetting.includes('no_headers_in_email')) {
            $('#emailModalAttachmentPath').val('/lb/print_report?id=' + currentRequestId + '&reportId=xx&type=report&showHeaders=false');
        } else {
            $('#emailModalAttachmentPath').val('/lb/print_report?id=' + currentRequestId + '&reportId=xx&type=report');
        }
        $('#emailModalToAddress').val(currentRequestCustomerEmail);
        $('#sendEmailModal').modal('show');
    });
    $('#createInvoiceBtn').on('click', function () {
        var postUrl = JSUTIL.getUrl('/lb/invoice?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, createInvoiceCallback);
    });
    $('#createProformaInvoiceBtn').on('click', function () {
        var postUrl = JSUTIL.getUrl('/lb/proforma_invoice?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, createProformaInvoiceCallback);
    });
    $('#printGenerateULRBtn').on('click', function () {
        JSUTIL.startSpinner();
        var postUrl = JSUTIL.getUrl('/lb/generate_unique_number?id=' + currentRequestId);
        JSUTIL.callAJAXGet(postUrl, callbackAfterGenerateULR, null);
    });
    $('#editRequestSampleTypeSelect').on('change', function () {
        var currentVal = $(this).val();
        $('.editRequestField').hide();
        $('#layoutRenderer_editForm .dynamic-field').remove();
        $('#allSamplesTableHeader').empty();
        $('#allSamplesTable').empty();
        if (currentVal) {
            postUrl = JSUTIL.getUrl('/lb/group_layout_fields?sampleType=' + currentVal);
            JSUTIL.callAJAXGet(postUrl, buildEditFieldsFromLayout);
        }
    });
    $('#editRequestAccountInput').on('change', function () {
        var customerId = $('#editCustomerIdField').val();
        JSUTIL.startSpinner();
        var postUrl = JSUTIL.getUrl('/sales/customer/contacts?id=' + customerId);
        JSUTIL.callAJAXGet(postUrl, getEditAccountContactsCallback, null);
    });
    $('#addSampleBtn').on('click', function () {
        var innerHtml = LAYOUT.buildLayout(currentSampleLayoutFields, 'form', 'createSampleInput', 'layoutRenderer_newSampleForm');
        $('#layoutRenderer_newSampleForm').append(innerHtml);
        $(".select2").select2();
        JSUTIL.reinitializeInputTypes();
        $('.createSampleInput[name="Unit"]').empty();
        var innerHtml2 = '<option value="">--none--</option>';
        $.each(uomList, function (i, val) {
            innerHtml2 += `<option value="${val.name}">${val.name} (${val.description})</option>`;
        });
        $('.createSampleInput[name="Unit"]').append(innerHtml2);
        $('#newSamplePanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#customParametersBtn').on('click', function () {
        $('#addCustomParameter_sampleSelectList').empty();
        $('.select2-selection__choice').remove();
        var innerHtml4 = '<option value="">--none--</option>';
        $.each(currentSampleList, function (i, val) {
            innerHtml4 += `<option data-value="${val.id}" value="${val.sampleId}">${val.sampleId}</option>`;
        });
        $('#addCustomParameter_sampleSelectList').append(innerHtml4);
        $('#newParametersTableBody .parameterItemInput').val('');
        $('input[name="numberOfReadings"]').val('1');
        $('#newParametersTableBody').empty();
        var innerHtml2 = `<tr class="newParameterRow">
                            <td><input type="text" class="form-control parameterItemInput" name="description"></td>
                            <td><input type="text" class="form-control parameterItemInput" name="testRemarks"></td>
                            <td><input type="text" class="form-control parameterItemInput" name="testMethod"></td>
                            <td><input type="text" class="form-control parameterItemInput" name="specification"></td>
                            <td><input type="text" class="form-control parameterItemInput" name="remarks"></td>
                            <td><input type="number" class="form-control parameterItemInput" name="price"></td>    
                        </tr>`;
        $('#newParametersTableBody').append(innerHtml2);
        $('#inwardAddCustomParameterPanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#editSamplesBtn').on('click', function () {
        $('.editSampleInput').removeAttr('readonly');
        $('.editSampleInput').removeAttr('disabled');
        $(this).hide();
        $('#editSaveSamplesBtn').show();
    });
    $('#editSaveSamplesBtn').on('click', function () {
        createSamples();
    });
    $('#addSampleImageBtn').on('click', function () {
        $('#sampleSelectImagePanel').empty();
        var innerHtml = '<option value="">--none--</option>';
        $.each(currentSampleList, function (i, val) {
            innerHtml += `<option value="${val.sampleId}">${val.sampleId}</option>'`
        });
        $('#sampleSelectImagePanel').append(innerHtml);
        $('#sampleImagePanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#allSamplesTable').on('click', '.deleteSampleSelect', function () {
        currentRequestItemId = $(this).attr('name');
        MODALUTIL.deleteConfirmModal(deleteLabSampleCallback);
    });
    $('#sampleSelectionForParameters').on('change', function () {
        var innerHtml = '';
        selectedLabSampleId = $(this).val();
        $('#allParametersTableBody').empty();
        $.each(currentRequestItemList, function (i, val) {
            if (selectedLabSampleId === val.sampleId) {
                // console.log('abcd',val)
                innerHtml += '<tr><td>';
                if (currentRequestData.requestStatus != 'New' && currentRequestData.requestStatus != 'Rejected' && currentRequestData.requestStatus != 'Sample Rejected') {
                    innerHtml += '<button type="button" class="btn btn-default deleteTrSelect deleteParameterSelect" disabled=""><i class="fa fa-trash "></i></button>';
                } else {
                    innerHtml += '<button type="button" class="btn btn-danger deleteTrSelect deleteParameterSelect" name="' + val.id + '"><i class="fa fa-trash "></i></button>';
                }
                innerHtml += `</td>`;
                if (val.parameter) {
                    innerHtml += `<td>${val.parameter.name}<br><span>${val.parameter.service.name}</span></td>
                                <td>${val.parameter.unit}</td>`;
                } else {
                    innerHtml += `<td>${val.description}</td>
                                <td>${val.testRemarks}</td>`;
                }
                if (val.labTestMethod != '') {
                    innerHtml += `<td>${val.labTestMethod.name}</td>`;
                } else {
                    if (val.testMethod != '') {
                        innerHtml += `<td>${val.testMethod}</td>`;
                    } else {
                        innerHtml += '<td></td>';
                    }
                }
                innerHtml += `<td>${val.specification}</td><td>${val.parameter.numberOfReadings? val.parameter.numberOfReadings : val.numberOfReadings}<td>`;
                if (val.remarks) {
                    innerHtml += `<td>${val.remarks}</td>`;
                } else {
                    innerHtml += `<td>${val.planningStatus}</td>`
                }
                innerHtml += `<td class="lbParametercharge">${val.price}</td>
                    </tr>`;
            }
        });
        $('#allParametersTableBody').append(innerHtml);
        if (selectedLabSampleId === '') {
            $('#allParametersTable').hide();
        } else {
            $('#allParametersTable').show();
        }
    });
    $('#addTestsBtn').on('click', function () {
        $('#addTests_serviceSelectList').empty();
        var innerHtml = '<option value="">--none--</option>';
        $.each(testList, function (i, val) {
            if (val.testMethod != null) {
                innerHtml += `<option value="${val.id}">${val.name} (${val.testMethod})</option>`;
            }
            else {
                innerHtml += `<option value="${val.id}">${val.name}</option>`;
            }
        });
        $('#addTests_serviceSelectList').append(innerHtml);
        if (companySetting.includes('multiple_samples_per_request')) {
            $('#addTests_sampleSelectList').empty();
            var innerHtml2 = '<option value="">--none--</option>';
            $.each(currentSampleList, function (i, val) {
                innerHtml2 += `<option value="${val.id}">${val.sampleId}</option>`;
            });
            $('#addTests_sampleSelectList').append(innerHtml2);
            $('#addTests_sampleSelectListInput').show();
        } else {
            $('#addTests_sampleSelectListInput').hide();
        }
        $('#addTestsPanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#addServiceBtn').on('click', function () {
        $('#serviceSelectList').empty();
        var innerHtml = '<option value="">--none--</option>';
        $.each(testList, function (i, val) {
            innerHtml += `<option value="${val.id}">${val.name}</option>`;
        });
        $('#serviceSelectList').append(innerHtml);
        if (companySetting.includes('multiple_samples_per_request')) {
            $('#sampleSelectList').empty();
            var innerHtml2 = '<option value="">--none--</option>';
            $.each(currentSampleList, function (i, val) {
                innerHtml2 += `<option value="${val.id}">${val.sampleId}</option>`;
            });
            $('#sampleSelectList').append(innerHtml2);
            $('#sampleSelectListInput').show();
        } else {
            $('#sampleSelectListInput').hide();
        }
        $('#newServicePanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#addParameterBtn').on('click', function () {
        $('.serviceSelectInput').empty();
        var innerHtml = '<option value="">--none--</option>';
        $.each(testList, function (i, val) {
            innerHtml += `<option value="${val.id}">${val.name}</option>`;
        });
        $('.serviceSelectInput').append(innerHtml);
        if (companySetting.includes('multiple_samples_per_request')) {
            $('.sampleSelectInput').empty();
            var innerHtml2 = '<option value="">--none--</option>';
            $.each(currentSampleList, function (i, val) {
                innerHtml2 += `<option value="${val.id}">${val.sampleId}</option>`;
            });
            $('.sampleSelectInput').append(innerHtml2);
            $('#selectSingleParameterSampleInput').show();
        } else {
            $('#selectSingleParameterSampleInput').hide();
        }
        $('#newParameterPanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#selectParametersBtn').on('click', function () {
        $('#selectParameters_serviceSelectList').empty();
        var innerHtml = '<option value="">--none--</option>';
        $.each(testList, function (i, val) {
            innerHtml += `<option value="${val.id}">${val.name}</option>`;
        });
        $('#selectParameters_serviceSelectList').append(innerHtml);
        $('#selectParameterPanel').show();
        $('#allRequestPanel').hide();
        $('#editRequestPanel').hide();
        $('#newRequestPanel').hide();
    });
    $('#allParametersTable').on('click', '.deleteParameterSelect', function () {
        currentRequestItemId = $(this).attr('name');
        currentRequestItemPrice = $(this).parent().parent().find('.lbParametercharge').text();
        MODALUTIL.deleteConfirmModal(deleteSampleRequestItemCallback);
    });
    $('#sampleSelectionForFieldData').on('change', function () {
        var parameterObj = [];
        var innerHtml = '';
        selectedFieldSampleId = $(this).val();
        $('#allFieldDataTableBody').empty();
        $.each(currentFieldData, function (i, val) {
            $.each(val.requestItems, function (i, val2) {
                if (selectedFieldSampleId === val2.sampleId) {
                    innerHtml += '<tr><td><button type="button" class="btn btn-danger deleteTrSelect deleteParameterSelect" name="' + val2.id + '" style="margin-right: 5px;"><i class="fa fa-trash "></i></button>';
                    if (val2.numberOfReadings === 1 && val2.parameter.formula == "") {
                        innerHtml += '<button class="btn btn-white deleteTrSelect expand-btn" id="expandBtn_' + val2.parameter.id + '" name="' + val2.parameter.id + '" data-id="' + val2.id + '"><i class="fa fa-chevron-down"></i></button>' +
                            '<button class="btn btn-white deleteTrSelect contract-btn" id="contractBtn_' + val2.parameter.id + '" name="' + val2.parameter.id + '" style="display: none;"><i class="fa fa-chevron-up"></i></button>';
                    }
                    innerHtml += '</td>' +
                        `<td>${val2.parameter.name}<br><span>${val2.service.name}</span></td>
                    <td>${val2.parameter.unit}</td>`;
                    if (val2.labTestMethod != '') {
                        innerHtml += `<td>${val2.labTestMethod.name}</td>`;
                    } else {
                        if (val2.testMethod != '') {
                            innerHtml += `<td>${val2.testMethod}</td>`;
                        } else {
                            innerHtml += '<td></td>';
                        }
                    }
                    innerHtml += '<td>';
                    if (val2.parameter.formula != '') {
                        if (val2.numberOfReadings > 1) {
                            for (var j = 0; j < val2.numberOfReadings; j++) {
                                innerHtml += `<input type="text" class="form-control fieldParameterInput sampleTestResultMultiple" name="${val2.parameter.number}" id="" data-id="${val2.parameter.id}" aria-description="${val2.sampleId}" aria-details="${j}" readonly>`;
                            }
                        } else {
                            innerHtml += `<input type="text" class="form-control fieldParameterInput sampleTestResult" name="${val2.parameter.number}" id="requestLnItem_${val2.parameter.id}_TestResult" aria-description="${val2.sampleId}" value="${val2.testResult}" readonly>`;
                        }
                    } else {
                        if (val2.numberOfReadings > 1) {
                            for (var j = 0; j < val2.numberOfReadings; j++) {
                                innerHtml += `<input type="text" class="form-control fieldParameterInput sampleTestResultMultiple" name="${val2.parameter.number}" id="" data-id="${val2.parameter.id}" aria-description="${val2.sampleId}" aria-details="${j}">`;
                            }
                        } else if (val2.numberOfReadings === 1) {
                            parameterObj.push(val2.parameter.id);
                            innerHtml += `<input type="text" class="form-control fieldParameterInput sampleTestResult" name="${val2.parameter.number}" id="requestLnItem_${val2.parameter.id}_TestResult" value="${val2.testResult}" aria-description="${val2.sampleId}">`;
                        }
                    }
                    innerHtml += `</td></tr>
                    <tr class="parameterItemRow_${val2.parameter.id}" name="${val2.sampleId}" style="display: none;">
                    <td colspan="5">
                    <div class="table-responsive" >
                    <table class="table table-bordered table-hover">
                    <thead>
                    <tr>
                    <th>Parameter Item</th>
                    <th>Unit</th>
                    <th>Readings</th>
                    </tr>
                    </thead>
                    <tbody class="allParameterItemTable_${val2.parameter.id}" name="${val2.sampleId}"></tbody>
                    </table>
                    </div>
                    </td>
                    </tr>`;
                }
            });
        });
        $('#allFieldDataTableBody').append(innerHtml);
        JSUTIL.callAJAXPost(JSUTIL.getUrl('/lb/services/field_parameter_items_multiple'), JSON.stringify(parameterObj), getParameterItemsCallback);
        if (selectedFieldSampleId === '') {
            $('#allFieldDataTable').hide();
        } else {
            $('#allFieldDataTable').show();
        }
        $('.sampleTestResult').on('change', function () {
            let currentParameterNumber = $(this).attr('name');
            let currentRequestSampleId = $(this).attr('aria-description');
            calculateParameter(currentParameterNumber, null, currentRequestSampleId);
        });
        $('.sampleTestResultMultiple').on('change', function () {
            let currentParameterNumber = $(this).attr('name');
            let currentParameterIndex = $(this).attr('aria-details');
            let currentRequestSampleId = $(this).attr('aria-description');
            calculateParameter(currentParameterNumber, currentParameterIndex, currentRequestSampleId);
        });
    });
    $('#saveFieldParametersBtn').on('click', function () {
        let requestObj = {};
        requestObj['id'] = currentRequestId;
        requestObj['lineItemList'] = [];
        $.each(currentFieldData, function (i, val) {
            if (val.sample.sampleId === selectedFieldSampleId) {
                $.each(val.requestItems, function (i, requestItem) {
                    let lineItem = {};
                    lineItem['id'] = requestItem.id;
                    lineItem['testResult'] = '';
                    lineItem['readings'] = [];
                    if (requestItem.parameter.numberOfReadings > 1) {
                        let reading = {};
                        reading['value'] = '';
                        $('.fieldParameterInput[name="' + requestItem.parameter.number + '"]').each(function () {
                            reading['id'] = $(this).attr('id');
                            reading['parameterItem'] = '';
                            reading['value'] += $(this).val() + ';';
                        });
                        if (reading['value'].substring(reading['value'].length - 1, reading['value'].length) === ';') {
                            reading['value'] = reading['value'].substring(0, reading['value'].length - 1) || 0;
                        }
                        lineItem['readings'].push(reading);
                    } else {
                        lineItem['testResult'] = $('#requestLnItem_' + requestItem.parameter.id + '_TestResult').val();
                    }
                    $('.fieldParameterItemRow_' + requestItem.parameter.id).each(function () {
                        console.log($(this).attr('name'));
                        let reading = {};
                        reading['id'] = $('.fieldParameterItemInput[data-id="' + $(this).attr('name') + '"]').attr('id');
                        reading['parameterItem'] = $(this).attr('name');
                        reading['value'] = '';
                        $('.fieldParameterItemInput[data-id="' + reading['parameterItem'] + '"]').each(function () {
                            reading['value'] += $(this).val() + ';';
                        });
                        if (reading['value'].substring(reading['value'].length - 1, reading['value'].length) === ';') {
                            reading['value'] = reading['value'].substring(0, reading['value'].length - 1) || 0;
                        }
                        lineItem['readings'].push(reading);
                    });
                    requestObj['lineItemList'].push(lineItem);
                });
            }
        });
        console.info(requestObj);
        var postUrl = JSUTIL.getUrl('/lb/testing/save_field_data');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(requestObj), callbackAfterSaveFieldDataReadings);
    });
    $('#allFieldDataTableBody').on('click', '.deleteParameterSelect', function () {
        currentRequestItemId = $(this).attr('name');
        currentRequestItemPrice = $(this).parent().parent().find('.lbParametercharge').text();
        MODALUTIL.deleteConfirmModal(deleteSampleRequestItemCallback);
    });
    $('#allFieldDataTableBody').on('click', '.expand-btn', function () {
        currentFieldParameterId = $(this).attr('name');
        currentRequestItemId = $(this).data('id');
        $('.parameterItemRow_' + currentFieldParameterId + '[name="' + selectedFieldSampleId + '"]').show();
        $(this).hide();
        $('#contractBtn_' + currentFieldParameterId).show();
    });
    $('#allFieldDataTableBody').on('click', '.contract-btn', function () {
        currentFieldParameterId = $(this).attr('name');
        $('.parameterItemRow_' + currentFieldParameterId + '[name="' + selectedFieldSampleId + '"]').hide();
        $(this).hide();
        $('#expandBtn_' + currentFieldParameterId).show();
    });
    $('#addWitnessItemRowsBtn').on('click', function () {
        var innerHtml = '<tr class="newItemEntry" name="">' +
            '<td><div class="checkbox" style="margin:0;"><input class="deleteItemCreatedEntryRow" name="" type="checkbox"><label></label></td>' +
            '<td><input type="text" name="firstName" class="form-control newItemInput"/></td>' +
            '<td><input type="text" name="lastName" class="form-control newItemInput"/></td>' +
            '<td><input type="text" name="designation" class="form-control newItemInput"/></td>' +
            '</tr>';
        $('#allAnalysisWitnessTable').append(innerHtml);
    });
    $('#editWitnessItemRowsBtn').on('click', function () {
        $('.newItemInput').removeAttr('readonly');
        $(this).hide();
        $('#saveWitnessItemRowsBtn').show();
        $('#addWitnessItemRowsBtn').removeAttr("disabled");
    });
    $('#saveWitnessItemRowsBtn').on('click', function () {
        let items = [];
        $('#allAnalysisWitnessTable tr.newItemEntry').each(function () {
            var witnessId = $(this).attr('name');
            let item = {
                id: witnessId,
                firstName: $(this).find('.newItemInput[name="firstName"]').val(),
                lastName: $(this).find('.newItemInput[name="lastName"]').val(),
                designation: $(this).find('.newItemInput[name="designation"]').val(),
                requestId: $('#editRequestId').val()
            };
            if (item['firstName'] !== '' && item['lastName'] !== '' && item['designation']) {
                items.push(item);
            }
        });
        console.log(items);
        var postUrl = ('/data/AnalysisWitness/upsert_multiple');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(items), saveAnalysisWitnessesCallBack);
    });
    $('#deleteWitnessItemBtn').on('click', function () {
        let jsObj = [];
        let witnessId = '';
        $('.deleteItemCreatedEntryRow:checked').each(function () {
            witnessId = $(this).attr('name');
            if (witnessId != '') {
                jsObj.push(Number(witnessId));
            } else {
                $(this).closest('tr').remove();
                return;
            }
        });
        console.log(jsObj);
        if (jsObj.length > 0) {
            JSUTIL.callAJAXPost('/data/AnalysisWitness/delete_multiple', JSON.stringify(jsObj), deleteRequestItemCompleteCallback);
        }
    });
    $('#allAnalysisWitnessTable').on('change', '.deleteItemCreatedEntryRow', function () {
        toggleDeleteButton('#allAnalysisWitnessTable .deleteItemCreatedEntryRow', '#deleteWitnessItemBtn');
    });
    $('#addCoresItemRowsBtn').on('click', function () {
        $('#addTransformerCorePanel').show();
        $('#saveTransformerCoreBtn').show();
        $('#editRequestPanel').hide();
    });
    $('#allTransformerCoresTable').on('click', '.deleteCoreSelect', function () {
        let currentId = $(this).attr('name');
        JSUTIL.callAJAXPost(JSUTIL.getUrl('/data/TransformerCore/delete?id=' + currentId), deleteRequestItemCompleteCallback);
    });
    $('#allTransformerCoresTable').on('click', '.editCoreSelect', function () {
        currentCoreId = $(this).attr('name');
        $.each(currentTransformerCoreList, function (i, val) {
            if (Number(currentCoreId) === val.id) {
                $('.newCoreInput[name="name"]').val(val.name);
                $('.newCoreInput[name="ratedBurden"]').val(val.ratedBurden);
                $('.newCoreInput[name="accuracyClass"]').val(val.accuracyClass);
                $('.newCoreInput[name="averageLoadFactor"]').val(val.averageLoadFactor);
                $('.newCoreInput[name="minKneePointVoltage"]').val(val.minKneePointVoltage);
                $('.newCoreInput[name="maxIext"]').val(val.maxIext);
                $('.newCoreInput[name="maxRct"]').val(val.maxRct);
                $('.newCoreInput[name="adoptedRatio"]').val(val.adoptedRatio);
                $('.newCoreInput[name="sample.id"]').val(val.sample.id);
                $('.newCoreInput[name="sample.id"]').parent().find('.select2-selection__rendered').text(val.sample.sampleId);
                if (val.ratios != "") {
                    var coreRatios = JSON.parse(val.ratios);
                    $.each(coreRatios, function (i, ratio) {
                        var innerHtml = '<tr class="newRatioItemEntry" name="' + ratio.id + '">' +
                            '<td><button type="button" class="btn btn-danger deleteTrSelect" disabled><i class="fa fa-trash "></i></button></td>' +
                            '<td><input type="text" name="name" class="form-control newRatioInput" value="' + ratio.name + '"/></td>' +
                            '<td><input type="text" name="value" class="form-control newRatioInput" value="' + ratio.value + '"/></td>' +
                            '</tr>';
                        $('#allCoreRatioTable').append(innerHtml);
                    })
                }
            }
        });
        $('#addTransformerCorePanel').show();
        $('#updateTransformerCoreBtn').show();
        $('#editRequestPanel').hide();
    });
    $('#allTransformerCoresTable').on('click', '.core_expand-btn', function () {
        var currentId = $(this).attr('name');
        $('.coreRatioRow[name="' + currentId + '"]').show();
        $(this).hide();
        $('.core_contract-btn[name="' + currentId + '"]').show();
    });
    $('#allTransformerCoresTable').on('click', '.core_contract-btn', function () {
        currentId = $(this).attr('name');
        $('.coreRatioRow[name="' + currentId + '"]').hide();
        $(this).hide();
        $('.core_expand-btn[name="' + currentId + '"]').show();
    });
    $('#fileInput').on('change', function (e) {
        $('#fileNameText').text(e.target.files[0].name);
        multipartFile = e.target.files[0];
    });
    $('#processBtn').on('click', function () {
        $('#loadingError').hide();
        $('#importResults').hide();
        $('#insertedTable').empty();
        var formData = new FormData();
        formData.append('File', multipartFile);
        var objectName = $('#permissionObjectName').val();
        JSUTIL.callAJAXFilePost($('#fileForm').attr('action') + '&objectName=' + objectName, formData, afterCsvImportHandle, null);
    });
    $("#emailModalSendBtn").click(function () {
        if (uploadPath) {
            $('#emailModalAttachmentPath').val(null);
            $('#emailModalUploadPath').val(uploadPath);
        } else {
            $('#emailModalAttachmentPath').val(emailAttachmentPath);
            $('#emailModalUploadPath').val(null);
        }
        console.log($('#emailModalUploadPath').val());
        var postUrl = '/email/send_single';
        var email_modal_obj = {};
        email_modal_obj['toAddress'] = $('.emailModalInput[name="toAddress"]').val();
        email_modal_obj['subject'] = $('.emailModalInput[name="subject"]').val();
        email_modal_obj['textBody'] = $('.emailModalInput[name="textBody"]').val();
        email_modal_obj['fileName'] = $('#emailModalFileName').val();
        email_modal_obj['uploadPath'] = $('#emailModalUploadPath').val();
        console.log(email_modal_obj);
        $('#sendEmailModal').modal('hide');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(email_modal_obj), email_modal_sendSuccess);
    });
});
function afterCustomerSearchHandle1(response) {
    $.each(response, function (i, val) { });
    $('.serviceSelectInput2').typeahead({
        source: response,
        updater: function (selection) {
            console.info(selection)
            if (selection.id) {
                // FIX: Use the correct ID that matches your HTML
                $('#editCustomerIdField').val(selection.id);
                JSUTIL.startSpinner();
                var postUrl = '/sales/customer/contacts?id=' + selection.id;
                JSUTIL.callAJAXGet(postUrl, contactCustomer1, null);
            }
            return selection.name;
        }
    });
    $('.serviceSelectInput2').data('typeahead').source = response;

    // Force the typeahead to refresh its suggestions with the new data
    var currentVal = $('.serviceSelectInput2').val();
    if (currentVal.length > 0) {
        $('.serviceSelectInput2').typeahead('lookup');
    }
}
function contactCustomer1(response) {
    var innerHtml = '';
    $('#editRequestContactInput').empty();
    innerHtml += '<option value="">--none--</option>';
    $.each(response, function (i, val) {
        innerHtml += '<option value="' + val.id + '">' + val.firstName + ' ' + val.lastName + '</option>';
    });
    $('#editRequestContactInput').append(innerHtml);
    $('#editRequestContactInput').on('change', function () {
        var contactId = $(this).val();
        $('#contactId2').val(contactId);
    });
}
function exportToExcel() {
    JSUTIL.startSpinner();

    // Get all checked request checkboxes
    const checkedRequests = [];
    $('.selectRequestChkbox:checked').each(function () {
        const requestId = $(this).attr('name');
        console.log('Checkbox request ID:', requestId, 'Type:', typeof requestId);
        if (requestId) {
            // Convert to number for comparison
            checkedRequests.push(Number(requestId));
        }
    });

    console.log('Checked request IDs:', checkedRequests);

    // Check if any requests are selected
    if (checkedRequests.length === 0) {
        JSUTIL.stopSpinner();
        JSUTIL.buildErrorModal('Please select at least one request to export.');
        return;
    }

    // Log recordList for debugging
    console.log('Available records:', recordList.map(r => ({ id: r.id, type: typeof r.id })));

    // Filter recordList to only include checked requests
    const selectedRecords = recordList.filter(record => {
        const recordId = Number(record.id);
        const isIncluded = checkedRequests.includes(recordId);
        console.log('Checking record ID:', record.id, 'Converted:', recordId, 'Included:', isIncluded);
        return isIncluded;
    });

    if (selectedRecords.length === 0) {
        JSUTIL.stopSpinner();
        JSUTIL.buildErrorModal('No valid records found for selected requests.');
        return;
    }

    console.log('Starting export for', selectedRecords.length, 'selected requests');

    // Group requests by zone
    const zoneData = {};
    let processedCount = 0;
    const totalRequests = selectedRecords.length;
    const BATCH_SIZE = 5; // Process 5 requests at a time
    let currentBatch = 0;

    // Function to process a single request
    function processSingleRequest(request, callback) {
        const zone = request.architectName || 'Unassigned Zone';
        const postUrl = JSUTIL.getUrl('/lb/request_data?id=' + request.id);

        JSUTIL.callAJAXGet(postUrl, function (objList) {
            try {
                if (!zoneData[zone]) {
                    zoneData[zone] = [];
                }

                if (objList && objList.sampleList && objList.sampleList.length > 0) {
                    objList.sampleList.forEach(sample => {
                        const sampleLineItems = objList.requestLineItems ?
                            objList.requestLineItems.filter(item =>
                                item.labSample &&
                                item.labSample.id === sample.id
                            ) : [];

                        if (sampleLineItems.length > 0) {
                            const rowData = {
                                'Date': JSUTIL.getDate(sample.packaging) || '',
                                'Ward': sample.type || '',
                                'Place': sample.name || '',
                                'Source': sample.method || '',
                                'parameters': {}
                            };

                            let hasAnyParameter = false;

                            sampleLineItems.forEach(lineItem => {
                                if (lineItem.parameter &&
                                    lineItem.parameter.name &&
                                    lineItem.testResult &&
                                    typeof lineItem.testResult === 'string' &&
                                    lineItem.testResult.trim() !== '') {

                                    const paramName = lineItem.parameter.name.trim();
                                    const testResult = lineItem.testResult.trim();

                                    rowData.parameters[paramName] = testResult;
                                    hasAnyParameter = true;
                                }
                            });

                            if (hasAnyParameter) {
                                zoneData[zone].push(rowData);
                            }
                        }
                    });
                }
            } catch (error) {
                console.error('Error processing request data for ID:', request.id, error);
            }

            processedCount++;
            console.log('Processed', processedCount, 'of', totalRequests, 'requests');
            callback();
        }, function () {
            console.error('Failed to load request data for ID:', request.id);
            processedCount++;
            console.log('Processed (with error)', processedCount, 'of', totalRequests, 'requests');
            callback();
        });
    }

    // Function to process a batch of requests
    function processBatch(startIndex) {
        const endIndex = Math.min(startIndex + BATCH_SIZE, totalRequests);
        const batch = selectedRecords.slice(startIndex, endIndex);

        console.log('Processing batch', currentBatch + 1, '- requests', startIndex + 1, 'to', endIndex);

        let batchCompleted = 0;

        batch.forEach(request => {
            processSingleRequest(request, function () {
                batchCompleted++;

                // When current batch is complete
                if (batchCompleted === batch.length) {
                    if (endIndex < totalRequests) {
                        // Process next batch after a small delay
                        currentBatch++;
                        setTimeout(function () {
                            processBatch(endIndex);
                        }, 100); // 100ms delay between batches
                    } else {
                        // All batches complete - export the data
                        console.log('All requests processed. Generating Excel...');
                        processAndExport(zoneData);
                    }
                }
            });
        });
    }

    // Start processing first batch
    processBatch(0);
}

// Keep the existing processAndExport and createExcelHTMLFile functions as they are
function processAndExport(zoneData) {
    // Collect ONLY parameters that have at least one non-empty value
    const parametersWithData = new Set();

    Object.keys(zoneData).forEach(zone => {
        zoneData[zone].forEach(row => {
            Object.keys(row.parameters).forEach(paramName => {
                const value = row.parameters[paramName];
                if (value && typeof value === 'string' && value.trim() !== '') {
                    parametersWithData.add(paramName.trim());
                }
            });
        });
    });

    const parameterList = Array.from(parametersWithData).sort();

    console.log('Parameters with data:', parameterList.length, '-', parameterList);

    // Check if we have any data to export
    if (parameterList.length === 0) {
        JSUTIL.stopSpinner();
        JSUTIL.buildInfoModal('No parameters with test results found to export.');
        return;
    }

    createExcelHTMLFile(zoneData, parameterList);
    JSUTIL.stopSpinner();
}

function createExcelHTMLFile(zoneData, parameterList) {
    // Check if there's data to export
    const hasData = Object.keys(zoneData).some(zone => zoneData[zone].length > 0);

    if (!hasData || parameterList.length === 0) {
        JSUTIL.buildErrorModal('No data with test results available to export.');
        return;
    }

    let html = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" 
              xmlns:x="urn:schemas-microsoft-com:office:excel" 
              xmlns="http://www.w3.org/TR/REC-html40">
        <head>
            <meta charset="utf-8">
            <style>
                table { 
                    border-collapse: collapse; 
                    width: 100%; 
                    margin-bottom: 30px;
                }
                th, td { 
                    border: 1px solid #000; 
                    padding: 8px; 
                    text-align: left; 
                }
                th { 
                    background-color: #4CAF50; 
                    color: white; 
                    font-weight: bold; 
                    text-align: center;
                }
                .zone-header { 
                    background-color: #2196F3; 
                    color: white; 
                    font-size: 18px; 
                    font-weight: bold; 
                    padding: 12px; 
                    margin-top: 20px;
                    margin-bottom: 10px;
                    text-align: center;
                }
                td { 
                    text-align: center; 
                }
            </style>
        </head>
        <body>`;

    let totalRows = 0;

    // Add tables for each zone (only zones with data)
    Object.keys(zoneData).sort().forEach(zoneName => {
        if (zoneData[zoneName].length > 0) {
            html += `<div class="zone-header">ZONE: ${zoneName}</div>`;
            html += '<table>';

            // Headers
            html += '<thead><tr>';
            html += '<th>Sr. No.</th>';
            html += '<th>Date</th>';
            html += '<th>Ward</th>';
            html += '<th>Place</th>';
            html += '<th>Source</th>';

            // Add ONLY parameter columns that are in parameterList
            parameterList.forEach(paramName => {
                html += `<th>${paramName}</th>`;
            });

            html += '</tr></thead><tbody>';

            // Data rows
            zoneData[zoneName].forEach((row, index) => {
                html += '<tr>';
                html += `<td>${index + 1}</td>`;
                html += `<td>${row.Date}</td>`;
                html += `<td>${row.Ward}</td>`;
                html += `<td>${row.Place}</td>`;
                html += `<td>${row.Source}</td>`;

                // Add parameter values ONLY for parameters in parameterList
                parameterList.forEach(paramName => {
                    const value = row.parameters[paramName] || '';
                    html += `<td>${value}</td>`;
                });

                html += '</tr>';
                totalRows++;
            });
            html += '</tbody>';
            html += '</table>';
        }
    });

    html += '</body></html>';

    // Download as .xls file
    try {
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const filename = `Zone_Wise_Export_${timestamp}.xls`;

        const blob = new Blob(['\ufeff', html], {
            type: 'application/vnd.ms-excel;charset=utf-8'
        });

        // Check if browser supports download attribute
        if (navigator.msSaveBlob) {
            // IE 10+
            navigator.msSaveBlob(blob, filename);
        } else {
            const link = document.createElement('a');
            if (link.download !== undefined) {
                const url = URL.createObjectURL(blob);
                link.setAttribute('href', url);
                link.setAttribute('download', filename);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
            } else {
                // Fallback for older browsers
                window.open('data:application/vnd.ms-excel,' + encodeURIComponent(html));
            }
        }

        const zonesWithData = Object.keys(zoneData).filter(zone => zoneData[zone].length > 0).length;
        JSUTIL.buildInfoModal(`Excel file "${filename}" has been downloaded successfully with ${zonesWithData} zone(s), ${totalRows} sample(s), and ${parameterList.length} parameter(s) with test results.`);
    } catch (error) {
        console.error('Error creating Excel file:', error);
        JSUTIL.buildErrorModal('Failed to create Excel file. Please try again.');
    }
}
function getParameterItemsCallback(response) {
    currentParameterItemList = response;
    let currentFormulaValue = null;
    if (response && response.length > 0) {
        $.each(response, function (i, val) {
            $.each(currentFieldData, function (i, fieldData) {
                $.each(fieldData.requestItems, function (i, requestItem) {
                    if (selectedFieldSampleId === requestItem.sampleId && val.parameter.id === requestItem.parameter.id) {
                        let innerHtml = `<tr class="fieldParameterItemRow_${val.parameter.id}" name="${val.id}" aria-description="${requestItem.sampleId}">
                            <td>${val.name} (${val.number})</td>
                            <td>${val.unit}</td>
                            <td>`;
                        let inputGroup = '';
                        for (var j = 0; j < val.numberOfReadings; j++) {
                            if (j % 3 === 0) {
                                if (inputGroup) {
                                    innerHtml += `<div style="display: flex; gap: 10px; margin-bottom: 5px;">${inputGroup}</div>`;
                                }
                                inputGroup = '';
                            }
                            if (val.type === "Formula") {
                                if (currentFormulaValue) {
                                    inputGroup += `<input type="text" class="form-control fieldParameterItemInput fieldParameterItemInputCalc" name="${val.number}" data-id="${val.id}" aria-description="${requestItem.sampleId}" aria-details="${j}" id="" value="${currentFormulaValue}" readonly>`;
                                } else {
                                    inputGroup += `<input type="text" class="form-control fieldParameterItemInput fieldParameterItemInputCalc" name="${val.number}" data-id="${val.id}" aria-description="${requestItem.sampleId}" aria-details="${j}" id="" readonly>`;
                                }
                            } else if (val.type === "Entry") {
                                inputGroup += `<input type="text" class="form-control fieldParameterItemInput fieldParameterItemInputEntry" name="${val.number}" data-id="${val.id}" aria-description="${requestItem.sampleId}" aria-details="${j}" id="">`;
                            } else {
                                if (currentFormulaValue) {
                                    inputGroup += `<input type="text" class="form-control fieldParameterItemInput fieldParameterItemInputCalc" name="${val.number}" data-id="${val.id}" aria-description="${requestItem.sampleId}" id="" value="${currentFormulaValue}" readonly>`;
                                } else {
                                    inputGroup += `<input type="text" class="form-control fieldParameterItemInput fieldParameterItemInputCalc" name="${val.number}" data-id="${val.id}" aria-description="${requestItem.sampleId}" aria-details="${j}" id="" readonly>`;
                                }
                            }
                        }
                        if (inputGroup) {
                            innerHtml += `<div style="display: flex; gap: 10px; margin-bottom: 5px;">${inputGroup}</div>`;
                        }
                        innerHtml += `</td></tr>`;
                        $('.allParameterItemTable_' + val.parameter.id + '[name="' + requestItem.sampleId + '"').append(innerHtml);
                    }
                });
            });
        });
    }
    $.each(currentFieldDataReadings, function (i, val) {
        if (val.requestLineItem.sampleId === selectedFieldSampleId) {
            if (val.labParameterItem.formula) {
                currentFormulaValue = calculateFormulaOnLoad(val.labParameterItem.formula, val.numberOfReadings);
            }
            if (val.labParameterItem.type === 'Entry') {
                if (val.Value.indexOf(';') >= 0) {
                    let valuesArray = val.Value.split(';');
                    $('.fieldParameterItemInputEntry[name="' + val.labParameterItem.number + '"]').each(function (i, val2) {
                        if (valuesArray && i < valuesArray.length) {
                            $(this).attr("id", val.id);
                            $(this).val(valuesArray[i]);
                        }
                    });
                } else {
                    $('.fieldParameterItemInputEntry[name="' + val.labParameterItem.number + '"]').attr('id', val.id);
                    $('.fieldParameterItemInputEntry[name="' + val.labParameterItem.number + '"]').val(val.value);
                }
            } else if (val.labParameterItem.type === 'Formula' && val.labParameterItem.numberOfReadings > 1) {
                let valuesArray = val.Value.split(';');
                $('.fieldParameterItemInputCalc[name="' + val.labParameterItem.number + '"]').each(function (i, val2) {
                    if (valuesArray && i < valuesArray.length) {
                        $(this).attr("id", val.id);
                        $(this).val(valuesArray[i]);
                    }
                });
            } else {
                val.Value = val.Value.replaceAll(';', '');
                let currentVal = $('.fieldParameterItemInputCalc[name="' + val.labParameterItem.number + '"]').val();
                if (val.value && !currentVal) {
                    $('.fieldParameterItemInputCalc[name="' + val.labParameterItem.number + '"]').val(val.value);
                }
                $('.fieldParameterItemInputCalc[name="' + val.labParameterItem.number + '"]').attr('id', val.id);
            }
            if (val.requestLineItem.testResult.indexOf(';') >= 0) {
                let testResultArray = val.requestLineItem.testResult.split(';');
                $('.fieldParameterInput[name="' + val.requestLineItem.parameter.number + '"]').each(function (i, val2) {
                    if (testResultArray && i < testResultArray.length) {
                        $(this).val(testResultArray[i]);
                    }
                });
            } else {
                $('.fieldParameterInput[name="' + val.requestLineItem.parameter.number + '"]').val(val.requestLineItem.testResult);
            }
        }
    });
    $('.fieldParameterItemInputEntry').on('change', function () {
        let parameterItemNumber = $(this).attr('name');
        let readingIndex = Number($(this).attr('aria-details'));
        let currentValue = $(this).val();
        populateFormulae(parameterItemNumber, readingIndex, currentValue);
    });
}
function calculateParameter(parameterId, index, sampleId) {
    $.each(currentFieldData, function (i, val) {
        if (val.sample.sampleId === selectedFieldSampleId) {
            $.each(val.requestItems, function (i, requestItem) {
                if (requestItem.parameter.formula.indexOf(parameterId) >= 0) {
                    recalculateParameterFormula(requestItem.parameter.formula, parameterId, requestItem.parameter.number, index, sampleId, requestItem.parameter.numberofDecimals);
                    $.each(currentFieldData, function (i, val2) {
                        if (val2.sample.sampleId === selectedFieldSampleId) {
                            $.each(val2.requestItems, function (i, requestItem2) {
                                if (requestItem2.parameter.formula.indexOf(requestItem.parameterNumber) >= 0) {
                                    recalculateParameterFormula(requestItem2.parameter.formula, requestItem.parameter.number, requestItem2.parameter.number, index, sampleId), requestItem2.parameter.numberofDecimals;
                                }
                            });
                        }
                    });
                }
            });
        }
    });
}
var PDFExport2 = (function () {
    var defaultOptions = {
        margin: [0.5, 0.5, 0.5, 0.5],
        filename: 'myfile.pdf',
        image: { type: 'jpeg', quality: 0.9 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'A4', orientation: 'portrait' },
        pagebreak: { avoid: '.footer' }
    };
    var options = {};
    function callAJAXPost(callUrl, data, onSuccessCallback) {
        var token = $("meta[name='_csrf']").attr("content");
        var header = $("meta[name='_csrf_header']").attr("content");
        var headers = {};
        headers[header] = token;
        $.ajax({
            url: callUrl,
            enctype: 'multipart/form-data',
            type: 'POST',
            headers: headers,
            processData: false,
            contentType: false,
            data: data
        }).done(function (data) {
            onSuccessCallback(data);
        }).fail(function (jqXHR, textStatus, error) {
            if (jqXHR.status === 0) {
                location.reload();
            }
            console.debug(jqXHR.responseText);
            console.debug("Post error: " + jqXHR);
            console.debug("Post error: " + textStatus);
            console.debug("Post error: " + error);
        });
    }
    return {
        generateAndUpload: function (config = {}) {
            const {
                url,
                reportId,
                element,
                ...restOptions
            } = config;
            console.log("PDFExport Debug Info:");
            console.log("Upload URL:", url);
            console.log("Report ID:", reportId);
            console.log("Element:", element);
            // Deep merge defaultOptions with user config
            options = {
                ...defaultOptions,
                ...restOptions,
                html2canvas: {
                    ...defaultOptions.html2canvas,
                    ...(restOptions.html2canvas || {})
                },
                jsPDF: {
                    ...defaultOptions.jsPDF,
                    ...(restOptions.jsPDF || {})
                },
                image: {
                    ...defaultOptions.image,
                    ...(restOptions.image || {})
                },
                pagebreak: {
                    ...defaultOptions.pagebreak,
                    ...(restOptions.pagebreak || {})
                }
            };
            const elementDOM = (typeof element === 'string') ? document.querySelector(element) : element;
            html2pdf().set(options).from(elementDOM).outputPdf('blob').then(function (pdfBlob) {
                const pdfFile = new File([pdfBlob], options.filename, { type: 'application/pdf' });
                const formData = new FormData();
                formData.append('file', pdfFile);
                const fullUrl = url + '?id=' + reportId;
                callAJAXPost(fullUrl, formData, function (response) {
                    console.log("Upload success:", response);
                });
            });
        }
    };
})();
function recalculateParameterFormula(formula, formulaInputField, formulaTargetfield, index, sampleId, numberOfDecimals) {
    let formulaItems = [], regEx = /{([^}]+)}/g, text = '';
    let averageString = [], inputFormulaArray = [];
    let averageCount = 0;
    while (text = regEx.exec(formula)) {
        formulaItems.push(text[1]);
    }
    $.each(formulaItems, function (i, val) {
        console.log('-->val: ', val);
        let inputElementVal = '', inputElementArray = [];
        let inputElement = '';
        if (sampleId) {
            inputElement = $('.fieldParameterInput[name="' + val + '"][aria-description="' + sampleId + '"]');
            console.log('-->inputElement: ', inputElement);
        } else {
            inputElement = $('.fieldParameterInput[name="' + val + '"]');
        }
        if (inputElement && inputElement.length > 1) {
            if (formula.indexOf('AVG(') >= 0 || formula.indexOf('MIN(') >= 0 || formula.indexOf('MAX(') >= 0 || formula.indexOf('SUM(') >= 0 || formula.indexOf('CUM(') >= 0) {
                inputElementVal = '';
                $.each(inputElement, function (x, ele) {
                    if (ele.value) {
                        if (inputElementVal.length > 0) {
                            inputElementVal += ',';
                        }
                        inputElementVal += Number(ele.value);
                        averageString.push(ele.value);
                        averageCount++;
                    }
                });
            } else if (!index && inputElement && inputElement.length > 1) {
                $.each(inputElement, function (x, ele) {
                    let currentInputVal = '';
                    if (sampleId) {
                        currentInputVal = $('.fieldParameterInput[name="' + val + '"][aria-description="' + sampleId + '"]').find('input[aria-deatils="' + x + '"]').val();
                    } else {
                        currentInputVal = $('.fieldParameterInput[name="' + val + '"]').find('input[aria-details="' + x + '"]').val();
                    }
                    inputElementArray.push(currentInputVal);
                });
                console.info(inputElementArray);
            } else {
                if (sampleId) {
                    inputElementVal = $('.fieldParameterInput[name="' + val + '"][aria-description="' + sampleId + '"]').find('input[aria-details="' + index + '"]').val();
                    console.log('-->inputElementVal: ', inputElementVal);
                } else {
                    inputElementVal = $('.fieldParameterInput[name="' + val + '"]').find('input[aria-details="' + index + '"]').val();
                }
            }
        } else {
            inputElementVal = inputElement.val();
            console.log('-->inputElementVal: ', inputElementVal);
            averageString.push(inputElementVal);
            averageCount++;
        }
        if (inputElementVal) {
            formula = formula.replaceAll('{' + val + '}', inputElementVal);
            if (inputFormulaArray) {
                let newArray = [];
                $.each(inputFormulaArray, function (z, ele3) {
                    ele3 = ele3.replaceAll('{' + val + '}', inputElementVal);
                    newArray.push(ele3);
                });
                inputFormulaArray = newArray;
            }
        }
        if (inputElementArray) {
            $.each(inputElementArray, function (y, ele2) {
                let f = formula.replaceAll('{' + val + '}', ele2);
                inputFormulaArray.push(f);
            });
        }
    });
    evalOneToManyParameterFormula(formula, inputFormulaArray, averageString, formulaTargetfield, sampleId, index, numberOfDecimals);
}
function evalOneToManyParameterFormula(formula, inputFormulaArray, averageString, formulaTargetfield, sampleId, index, numberOfDecimals) {
    console.info('-->formula: ', formula);
    console.info('-->inputFormulaArray: ', inputFormulaArray);
    let decimalValue = 2;
    if (numberOfDecimals) { decimalValue = Number(numberOfDecimals); }
    try {
        let inputCalcVal = 0.00, inputCalcArray = [];
        if (formula.indexOf('AVG(') >= 0 && averageString) {
            if (averageString.length > 1) {
                inputCalcVal = math.mean(averageString);
            } else {
                inputCalcVal = Number(averageString);
            }
        } else if (formula.indexOf('MIN(') >= 0 && averageString) {
            inputCalcVal = math.min(averageString);
        } else if (formula.indexOf('MAX(') >= 0 && averageString) {
            inputCalcVal = math.max(averageString);
        } else if (formula.indexOf('SUM(') >= 0 && averageString) {
            inputCalcVal = math.sum(averageString);
        } else if (formula.indexOf('CUM(') >= 0 && averageString) {
            inputCalcVal = math.cumsum(averageString);
        } else if (inputFormulaArray && inputFormulaArray.length > 1) {
            $.each(inputFormulaArray, function (z, ele3) {
                let calcVal = math.eval(ele3);
                inputCalcArray.push(calcVal);
            });
        } else {
            inputCalcVal = math.eval(formula);
            console.info('-->inputCalcVal: ', inputCalcVal);
        }
        var targetEleArray = '';
        if (sampleId) {
            targetEleArray = $('.fieldParameterInput[name="' + formulaTargetfield + '"][aria-description="' + sampleId + '"]');
        } else {
            targetEleArray = $('.fieldParameterInput[name="' + formulaTargetfield + '"]');
        }
        if (inputCalcVal) {
            if (targetEleArray && targetEleArray.length > 1) {
                if (sampleId) {
                    $('.fieldParameterInput[name="' + formulaTargetfield + '"][aria-description="' + sampleId + '"][aria-details="' + index + '"]').val(inputCalcVal.toFixed(2));
                } else {
                    $('.fieldParameterInput[name="' + formulaTargetfield + '"][aria-details="' + index + '"]').val(inputCalcVal.toFixed(decimalValue));
                }
            } else {
                if (sampleId) {
                    $('.fieldParameterInput[name="' + formulaTargetfield + '"][aria-description="' + sampleId + '"]').val(inputCalcVal.toFixed(decimalValue));
                } else {
                    $('.fieldParameterInput[name="' + formulaTargetfield + '"]').val(inputCalcVal.toFixed(decimalValue));
                }
            }
        }
        if (inputCalcArray) {
            $.each(inputCalcArray, function (z, ele3) {
                if (targetEleArray && targetEleArray.length > 1) {
                    if (sampleId) {
                        $('.fieldParameterInput[name="' + formulaTargetfield + '"][aria-description="' + sampleId + '"][aria-details="' + z + '"]').val(ele3.toFixed(decimalValue));
                    } else {
                        $('.fieldParameterInput[name="' + formulaTargetfield + '"][aria-details="' + z + '"]').val(ele3.toFixed(decimalValue));
                    }
                }
            });
        }
    } catch (e) { console.debug(e); }
}
function populateFormulae(fieldUniqueName, index, currentVal) {
    $.each(currentParameterItemList, function (i, val) {
        if (val.formula && val.formula.indexOf(fieldUniqueName) >= 0) {
            console.log("if: ", val);
            if (val.numberOfReadings && val.numberOfReadings > 1) {
                recalculateFormulaMultiple(val.formula, val.number, val.testResult, val.numberOfDecimals, index);
            } else {
                recalculateFormula(val.parameter.id, val.formula, val.number, val.testResult, val.numberOfDecimals, val.parameter.numberOfDecimals);
            }
            $.each(currentParameterItemList, function (j, val2) {
                if (val2.formula.indexOf(val.number) >= 0) {
                    recalculateFormula(val2.parameter.id, val2.formula, val2.number, val2.testResult, val.numberOfDecimals, val.parameter.numberOfDecimals);
                    $.each(currentParameterItemList, function (k, val3) {
                        if (val3.formula.indexOf(val2.number) >= 0) {
                            recalculateFormula(val3.parameter.id, val3.formula, val3.number, val3.testResult, val2.numberOfDecimals, val.parameter.numberOfDecimals);
                            $.each(allParameterItemList, function (l, val4) {
                                if (val4.formula.indexOf(val3.number) >= 0) {
                                    recalculateFormula(val4.parameter.id, val4.formula, val4.number, val4.testResult, val3.numberOfDecimals, val.parameter.numberOfDecimals);
                                }
                            });
                        }
                    });
                }
            });
        } else if (val.testResult && val.number && val.number.indexOf(fieldUniqueName) >= 0) {
            populateTestResult(val.parameter.id, currentVal, val.numberOfDecimals);
            $('.sampleTestResult').trigger('change');
            $('.sampleTestResultMultiple').trigger('change');
        }
    });
}
function populateTestResult(currentFieldParameter, inputCalcVal, numberOfDecimals) {
    try {
        console.info('-->currentFieldParameter: ', currentFieldParameter);
        console.info('-->final val: ', parseFloat(inputCalcVal).toFixed(numberOfDecimals));
        $('#requestLnItem_' + currentFieldParameter + '_TestResult').val(parseFloat(inputCalcVal).toFixed(numberOfDecimals));
    } catch (e) { console.info(e); }
}
function recalculateFormula(parameterId, formula, formulaInputField, isTestResult, numberOfDecimals, parameterNumberOfDecimals) {
    let formulaItems = [], regEx = /{([^}]+)}/g, text = '';
    let averageString = [];
    let averageCount = 0;
    if (parameterNumberOfDecimals === "") { parameterNumberOfDecimals = 2 };
    while (text = regEx.exec(formula)) {
        formulaItems.push(text[1]);
    }
    $.each(formulaItems, function (i, val) {
        let inputElement = $('.fieldParameterItemInput[name="' + val + '"]');
        if (inputElement.length === 0) {
            inputElement = $('fieldParameterInput[name="' + val + '"]').find('.sampleTestResult');
        }
        if (inputElement && inputElement.length > 1) {
            let inputVal = '';
            $.each(inputElement, function (x, ele) {
                if (ele.value) {
                    if (inputVal.length > 0) {
                        inputVal += ', ';
                    }
                    inputVal += ele.value.trim();
                    averageString.push(ele.value.trim());
                    averageCount++;
                }
            });
            if (inputVal) {
                formula = formula.replaceAll('{' + val + '}', inputVal);
            }
        } else {
            let inputVal = $(inputElement).val();
            if (!inputVal) {
                inputVal = $('.fieldParameterItemInputCalc[name="' + val + '"]').val();
            }
            if (inputVal) {
                inputVal = inputVal.replaceAll(";", "");
                formula = formula.replaceAll('{' + val + '}', inputVal.trim());
                averageString.push(inputVal.trim());
                averageCount++;
            }
        }
    });
    console.info('-->Evaluated F: ', formula);
    try {
        let inputCalcVal = 0.00;
        if (formula.indexOf('AVG(') >= 0 && averageString) {
            inputCalcVal = math.mean(averageString);
        } else if (formula.indexOf('MIN(') >= 0 && averageString) {
            inputCalcVal = math.min(averageString);
        } else if (formula.indexOf('MAX(') >= 0 && averageString) {
            inputCalcVal = math.max(averageString);
        } else if (formula.indexOf('SUM(') >= 0 && averageString) {
            inputCalcVal = math.sum(averageString);
        } else {
            inputCalcVal = math.eval(formula);
        }
        console.info('-->inputCalcVal: ', inputCalcVal);
        if (inputCalcVal || inputCalcVal === 0) {
            let decimalValue = 2;
            if (numberOfDecimals) { decimalValue = Number(numberOfDecimals); }
            if (parameterNumberOfDecimals) { parameterNumberOfDecimals = decimalValue };
            $('.fieldParameterItemInputCalc[name="' + formulaInputField + '"]').val(inputCalcVal.toFixed(decimalValue));
            if (isTestResult) {
                $('#requestLnItem_' + parameterId + '_TestResult').val(inputCalcVal.toFixed(parameterNumberOfDecimals));
            }
        }
    } catch (e) { console.info(e); }
}
function recalculateFormulaMultiple(formula, formulaInputField, isTestResult, numberOfDecimals, index) {
    let formulaItems = [], regEx = /{([^}]+)}/g, text = '';
    let averageString = [];
    let averageCount = 0;
    while (text = regEx.exec(formula)) {
        formulaItems.push(text[1]);
    }
    $.each(formulaItems, function (i, val) {
        let inputArray = $('.fieldParameterItemInputEntry[name="' + val + '"]');
        let inputElement = inputArray[index];
        if (inputElement && inputElement.length > 1) {
            let inputVal = '';
            $.each(inputElement, function (x, ele) {
                if (ele.value) {
                    if (inputVal.length > 0) {
                        inputVal += ', ';
                    }
                    inputVal += ele.value.trim();
                    averageString.push(ele.value.trim());
                    averageCount++;
                }
            });
            if (inputVal) {
                formula = formula.replaceAll('{' + val + '}', inputVal);
            }
        } else {
            let inputVal = $(inputElement).val();
            if (!inputVal) {
                inputVal = $($('.fieldParameterItemInputCalc[name="' + val + '"]')[index]).val();
            }
            if (inputVal) {
                formula = formula.replaceAll('{' + val + '}', inputVal.trim());
                averageString.push(inputVal.trim());
                averageCount++;
            }
        }
    });
    try {
        let inputCalcVal = 0.00;
        if (formula.indexOf('AVG(') >= 0 && averageString) {
            inputCalcVal = math.mean(averageString);
        } else if (formula.indexOf('MIN(') >= 0 && averageString) {
            inputCalcVal = math.min(averageString);
        } else if (formula.indexOf('MAX(') >= 0 && averageString) {
            inputCalcVal = math.max(averageString);
        } else if (formula.indexOf('SUM(') >= 0 && averageString) {
            inputCalcVal = math.sum(averageString);
        } else {
            inputCalcVal = math.eval(formula);
        }
        if (inputCalcVal) {
            let decimalValue = 2;
            if (numberOfDecimals) { decimalValue = Number(numberOfDecimals); }
            $($('.fieldParameterItemInputCalc[name="' + formulaInputField + '"]')[index]).val(inputCalcVal.toFixed(decimalValue));
        }
    } catch (e) { console.info(e); }
}
function calculateFormulaOnLoad(inputFormula, numberOfDecimals) {
    let formulaItems = [], regEx = /{([^}]+)}/g, text = '';
    let averageString = [];
    let averageCount = 0;
    if (!numberOfDecimals) {
        numberOfDecimals = 2;
    }
    while (text = regEx.exec(inputFormula)) {
        formulaItems.push(text[1]);
    }
    $.each(formulaItems, function (i, val) {
        $.each(currentFieldDataReadings, function (x, reading) {
            if (reading.labParameterItem.number === val) {
                inputFormula = inputFormula.replaceAll('{' + val + '}', reading.value);
                if (reading.value.indexOf(';') >= 0) {
                    let readingArray = reading.value.split(';');
                    for (let i = 0; i < readingArray.length; i++) {
                        averageString.push(readingArray[i]);
                    }
                } else {
                    averageString.push(reading.value.trim());
                }
                averageCount++;
            }
        });
    });
    try {
        inputFormula = inputFormula.replaceAll(';', '');
        let inputCalcVal = 0.00;
        if (inputFormula.indexOf('AVG(') >= 0 && averageString) {
            inputCalcVal = math.mean(averageString);
        } else if (inputFormula.indexOf('MIN(') >= 0 && averageString) {
            inputCalcVal = math.min(averageString);
        } else if (inputFormula.indexOf('MAX(') >= 0 && averageString) {
            inputCalcVal = math.max(averageString);
        } else if (inputFormula.indexOf('SUM(') >= 0 && averageString) {
            inputCalcVal = math.sum(averageString);
        } else {
            inputCalcVal = math.eval(inputFormula);
        }
        if (inputCalcVal) {
            let decimalValue = 2;
            if (numberOfDecimals) { decimalValue = Number(numberOfDecimals); }
            return inputCalcVal.toFixed(decimalValue);
        }
    } catch (e) { console.info(e); }
}
function toggleDeleteButton(checkboxSelector, buttonSelector) {
    const isChecked = $(checkboxSelector).is(':checked');
    $(buttonSelector).prop('disabled', !isChecked);
}
function deleteSampleRequestCallback() {
    var postUrl = JSUTIL.getUrl('/lb/delete?id=' + currentRequestId);
    JSUTIL.callAJAXGet(postUrl, deleteRequestCompleteCallback);
}
function hardDeleteSampleRequestCallback() {
    var postUrl = JSUTIL.getUrl('/lb/delete_no_trail?id=' + currentRequestId);
    JSUTIL.callAJAXGet(postUrl, deleteRequestCompleteCallback);
}
function getAuditTrailCallback(response) {
    $("#auditTrailModalTable").empty();
    var innerHtml = '';
    $.each(response, function (i, val) {
        innerHtml += '<tr>' +
            '<td>' + JSUTIL.getDateTime(val.createdDate) + '</td>' +
            '<td>' + val.employee.name + '</td>' +
            '<td>Record ' + val.type + '</td>' +
            '</tr>';
    });
    $("#auditTrailModalTable").append(innerHtml);
    $('#auditTrailModal').modal('show');
}
function callbackAfterGenerateULR(response) {
    if (response && response.ULR) {
        var ulrNumber = response.ULR;
        $("#urlDisplay").text("ULR: " + ulrNumber);
        $('#printGenerateULRBtn').attr('disabled', 'disabled');
    } else {
        console.error("ULR number generation failed");
    }
    JSUTIL.stopSpinner();
}
function getEditAccountContactsCallback(objList) {
    var innerHtml = '';
    $("#editRequestContactInput").empty();
    innerHtml += '<option value = "">--none--</option>';
    $.each(objList, function (i, val) {
        innerHtml += '<option value="' + val.id + '">' + val.firstName + ' ' + val.lastName + '</option>';
    });
    $("#editRequestContactInput").append(innerHtml);
}
function createSamples() {
    let requestObj = {};
    requestObj['request'] = {};
    requestObj['samples'] = [];
    $.each(currentSampleList, function (i, val) {
        let lineItem = {};
        lineItem['sampleId'] = $('.sampleLayoutTr_' + val.id).find('.editSampleInput[name="SampleId"]').text();
        lineItem['quantity'] = $('.sampleLayoutTr_' + val.id).find('.editSampleInputQty').val();
        lineItem['unit'] = $('.sampleLayoutTr_' + val.id).find('.editSampleInput[name="Unit"]').text();
        lineItem['id'] = $('.sampleLayoutTr_' + val.id).find('.deleteSampleSelect').attr('name');
        let currentElement = $('.sampleLayoutTr_' + val.id);
        lineItem['sample'] = {};
        $.each(currentSampleLayoutFields, function (i, val) {
            if (val.name.indexOf('Time') >= 0 || val.name.indexOf('DrawnDate') >= 0) {
                let lineItemVal = currentElement.find('.editSampleInput[name="' + val.name + '"]').val();
                if (lineItemVal) {
                    lineItem['sample'][JSUTIL.firstLower(val.name)] = JSUTIL.getDatabaseDateTime(lineItemVal);
                }
            } else if (val.name.indexOf('Date') >= 0) {
                let lineItemVal = currentElement.find('.editSampleInput[name="' + val.name + '"]').val();
                if (lineItemVal) {
                    lineItem['sample'][JSUTIL.firstLower(val.name)] = JSUTIL.toDatabaseDate(lineItemVal);
                }
            } else {
                let lineItemVal = currentElement.find('.editSampleInput[name="' + val.name + '"]').val();
                if (lineItemVal) {
                    lineItem['sample'][JSUTIL.firstLower(val.name)] = lineItemVal;
                }
            }
        });
        requestObj['samples'].push(lineItem);
    });
    console.log(requestObj);
    if (requestObj.samples.length > 0) {
        var postUrl = JSUTIL.getUrl('/lb/update_samples');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(requestObj), saveUpdateSamplesCallback);
    }
}
function deleteRequestCompleteCallback() {
    JSUTIL.startSpinner();
    JSUTIL.redirectTo('/app/lab/sample_inward');
}
function toQcCallback() {
    JSUTIL.startSpinner();
    JSUTIL.redirectTo('/app/lab/sample_inward');
}
function createProformaInvoiceCallback(data) {
    JSUTIL.startSpinner();
    JSUTIL.redirectTo('/sales/proforma/invoice?id=' + data);
}
function deleteLabSampleCallback() {
    var postUrl = JSUTIL.getUrl('/data/LabSample/delete?id=' + currentRequestItemId);
    JSUTIL.callAJAXGet(postUrl, deleteRequestItemCompleteCallback);
}
function deleteSampleRequestItemCallback() {
    if (!currentRequestItemPrice) { currentRequestItemPrice = 0.00; }
    var postUrl = JSUTIL.getUrl('/lb/delete_sampleitem?id=' + currentRequestItemId + '&requestid=' + currentRequestId + '&pricetoreduce=' + currentRequestItemPrice);
    JSUTIL.callAJAXGet(postUrl, deleteRequestItemCompleteCallback);
}
function deleteRequestItemCompleteCallback(response) {
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function afterCsvImportHandle(response) {
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function saveSampleRequestUpdateCallback(response) {
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function saveUpdateSamplesCallback(response) {
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function saveAnalysisWitnessesCallBack(response) {
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function callbackAfterSaveFieldDataReadings(response) {
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function email_modal_sendSuccess(e) {
    console.log(e);
}
function callAJAXPostCustom(callUrl, data, onSuccessCallback, onFailureCallback) {
    var token = $("meta[name='_csrf']").attr("content");
    var header = $("meta[name='_csrf_header']").attr("content");
    var headers = {};
    headers[header] = token;
    $.ajax({
        contentType: 'application/json',
        url: callUrl,
        dataType: 'json',
        type: 'POST',
        headers: headers,
        data: data
    }).done(function (data) {
        if (JSUTIL.isFunction(onSuccessCallback)) {
            onSuccessCallback(data);
        }
    }).fail(function (jqXHR, textStatus, error) {
        if (jqXHR.status === 0) {
            location.reload();
        }
        console.debug(jqXHR.responseText);
        console.debug("Post error: " + jqXHR);
        console.debug("Post error: " + textStatus);
        console.debug("Post error: " + error);
        if (JSUTIL.isFunction(onFailureCallback)) {
            onFailureCallback();
        }
    });
}